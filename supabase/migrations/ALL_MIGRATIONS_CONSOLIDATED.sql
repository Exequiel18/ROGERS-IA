-- ============================================
-- MIGRACIONES CONSOLIDADAS - FRONTIER FIRM
-- Copiar y pegar TODO este archivo en Supabase SQL Editor
-- ============================================

-- ============================================
-- MIGRACIÓN 002: Esquema Frontier Firm
-- ============================================

-- Tabla de monitoreo en tiempo real
CREATE TABLE IF NOT EXISTS real_time_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  metric_type VARCHAR(50) NOT NULL, -- 'roi', 'ventas', 'conversiones', 'leads'
  value DECIMAL(12, 2) NOT NULL,
  metadata JSONB,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_real_time_metrics_user_timestamp ON real_time_metrics(user_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_real_time_metrics_type ON real_time_metrics(metric_type);

-- Tabla de hand-off (traspaso a humano)
CREATE TABLE IF NOT EXISTS handoff_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  client_id UUID REFERENCES clients(id),
  conversation_id UUID,
  reason VARCHAR(100) NOT NULL, -- 'anomalia', 'solicitud_cliente', 'escalacion', 'error'
  priority VARCHAR(20) DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'assigned', 'resolved', 'escalated'
  assigned_to UUID REFERENCES auth.users(id),
  agent_notes TEXT,
  human_notes TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_handoff_requests_status ON handoff_requests(status);
CREATE INDEX IF NOT EXISTS idx_handoff_requests_user ON handoff_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_handoff_requests_priority ON handoff_requests(priority, status);

-- Tabla de ROI tracking
CREATE TABLE IF NOT EXISTS roi_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  revenue DECIMAL(12, 2) DEFAULT 0,
  costs DECIMAL(12, 2) DEFAULT 0,
  roi_percentage DECIMAL(5, 2) GENERATED ALWAYS AS (
    CASE 
      WHEN costs > 0 THEN ((revenue - costs) / costs * 100)
      ELSE 0
    END
  ) STORED,
  ventas_cerradas INTEGER DEFAULT 0,
  leads_generados INTEGER DEFAULT 0,
  conversion_rate DECIMAL(5, 2) GENERATED ALWAYS AS (
    CASE 
      WHEN leads_generados > 0 THEN (ventas_cerradas::DECIMAL / leads_generados * 100)
      ELSE 0
    END
  ) STORED,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, period_start)
);

CREATE INDEX IF NOT EXISTS idx_roi_tracking_user_period ON roi_tracking(user_id, period_start DESC);

-- Tabla de ventas cerradas por IA
CREATE TABLE IF NOT EXISTS ai_closed_sales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  client_id UUID REFERENCES clients(id),
  payment_id VARCHAR(255), -- ID de Mercado Pago
  amount DECIMAL(12, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'ARS',
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'approved', 'rejected', 'cancelled'
  closed_by_ai BOOLEAN DEFAULT true,
  handoff_required BOOLEAN DEFAULT false,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_closed_sales_user ON ai_closed_sales(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_closed_sales_status ON ai_closed_sales(status);
CREATE INDEX IF NOT EXISTS idx_ai_closed_sales_date ON ai_closed_sales(created_at DESC);

-- Tabla de anomalías detectadas
CREATE TABLE IF NOT EXISTS anomalies_detected (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  client_id UUID REFERENCES clients(id),
  anomaly_type VARCHAR(50) NOT NULL, -- 'payment_failure', 'conversation_error', 'api_error', 'unusual_behavior'
  severity VARCHAR(20) DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
  description TEXT NOT NULL,
  detected_by VARCHAR(50) DEFAULT 'ai_agent',
  resolved BOOLEAN DEFAULT false,
  resolution_notes TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_anomalies_user ON anomalies_detected(user_id);
CREATE INDEX IF NOT EXISTS idx_anomalies_resolved ON anomalies_detected(resolved, severity);
CREATE INDEX IF NOT EXISTS idx_anomalies_type ON anomalies_detected(anomaly_type);

-- Tabla de construcción autónoma (log de agentes)
CREATE TABLE IF NOT EXISTS autonomous_construction_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_role VARCHAR(50) NOT NULL,
  action_type VARCHAR(50) NOT NULL, -- 'created', 'modified', 'fixed', 'detected_gap'
  component_name VARCHAR(255),
  file_path TEXT,
  description TEXT,
  code_snippet TEXT,
  success BOOLEAN DEFAULT true,
  error_message TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_construction_log_agent ON autonomous_construction_log(agent_role);
CREATE INDEX IF NOT EXISTS idx_construction_log_success ON autonomous_construction_log(success, created_at DESC);

-- ============================================
-- MIGRACIÓN 003: Funciones RPC
-- ============================================

-- Función para actualizar ROI cuando se cierra una venta
CREATE OR REPLACE FUNCTION update_roi_on_sale(
  p_user_id UUID,
  p_period_start DATE,
  p_revenue DECIMAL,
  p_ventas INTEGER
)
RETURNS void AS $$
BEGIN
  INSERT INTO roi_tracking (
    user_id,
    period_start,
    period_end,
    revenue,
    ventas_cerradas
  )
  VALUES (
    p_user_id,
    p_period_start,
    (p_period_start + INTERVAL '1 month' - INTERVAL '1 day')::DATE,
    p_revenue,
    p_ventas
  )
  ON CONFLICT (user_id, period_start) 
  DO UPDATE SET
    revenue = roi_tracking.revenue + p_revenue,
    ventas_cerradas = roi_tracking.ventas_cerradas + p_ventas;
END;
$$ LANGUAGE plpgsql;

-- Función para actualizar ROI cuando se genera un lead
CREATE OR REPLACE FUNCTION update_roi_on_lead(
  p_user_id UUID,
  p_period_start DATE,
  p_leads INTEGER
)
RETURNS void AS $$
BEGIN
  INSERT INTO roi_tracking (
    user_id,
    period_start,
    period_end,
    leads_generados
  )
  VALUES (
    p_user_id,
    p_period_start,
    (p_period_start + INTERVAL '1 month' - INTERVAL '1 day')::DATE,
    p_leads
  )
  ON CONFLICT (user_id, period_start) 
  DO UPDATE SET
    leads_generados = roi_tracking.leads_generados + p_leads;
END;
$$ LANGUAGE plpgsql;

-- Función para obtener métricas agregadas
CREATE OR REPLACE FUNCTION get_aggregated_metrics(
  p_user_id UUID,
  p_hours INTEGER DEFAULT 24
)
RETURNS TABLE (
  total_revenue DECIMAL,
  total_sales INTEGER,
  total_leads INTEGER,
  avg_conversion_rate DECIMAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COALESCE(SUM(CASE WHEN m.metric_type = 'ventas' THEN m.value ELSE 0 END), 0) as total_revenue,
    COUNT(CASE WHEN m.metric_type = 'conversiones' THEN 1 END)::INTEGER as total_sales,
    COUNT(CASE WHEN m.metric_type = 'leads' THEN 1 END)::INTEGER as total_leads,
    CASE 
      WHEN COUNT(CASE WHEN m.metric_type = 'leads' THEN 1 END) > 0 
      THEN (COUNT(CASE WHEN m.metric_type = 'conversiones' THEN 1 END)::DECIMAL / 
            COUNT(CASE WHEN m.metric_type = 'leads' THEN 1 END) * 100)
      ELSE 0
    END as avg_conversion_rate
  FROM real_time_metrics m
  WHERE m.user_id = p_user_id
    AND m.timestamp >= NOW() - (p_hours || ' hours')::INTERVAL;
END;
$$ LANGUAGE plpgsql;

-- Función para actualizar métricas en tiempo real
CREATE OR REPLACE FUNCTION update_real_time_metrics()
RETURNS TRIGGER AS $$
BEGIN
  -- Actualizar métricas cuando se cierra una venta
  IF TG_TABLE_NAME = 'ai_closed_sales' AND NEW.status = 'approved' THEN
    INSERT INTO real_time_metrics (user_id, metric_type, value, metadata)
    VALUES (
      NEW.user_id,
      'ventas',
      NEW.amount,
      jsonb_build_object('sale_id', NEW.id, 'client_id', NEW.client_id)
    );
    
    INSERT INTO real_time_metrics (user_id, metric_type, value, metadata)
    VALUES (
      NEW.user_id,
      'conversiones',
      1,
      jsonb_build_object('sale_id', NEW.id)
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para actualizar métricas
DROP TRIGGER IF EXISTS trigger_update_metrics_on_sale ON ai_closed_sales;
CREATE TRIGGER trigger_update_metrics_on_sale
  AFTER INSERT OR UPDATE ON ai_closed_sales
  FOR EACH ROW
  WHEN (NEW.status = 'approved')
  EXECUTE FUNCTION update_real_time_metrics();

-- Función para detectar anomalías automáticamente
CREATE OR REPLACE FUNCTION detect_anomaly()
RETURNS TRIGGER AS $$
BEGIN
  -- Detectar si hay múltiples errores en poco tiempo
  IF TG_TABLE_NAME = 'agent_logs' AND NEW.tipo_evento = 'error' THEN
    INSERT INTO anomalies_detected (
      user_id,
      client_id,
      anomaly_type,
      severity,
      description,
      metadata
    )
    VALUES (
      NEW.user_id,
      NEW.client_id,
      'conversation_error',
      'medium',
      COALESCE(NEW.mensaje_usuario, 'Unknown') || ' - Error: ' || COALESCE(NEW.metadata->>'error', 'Unknown'),
      NEW.metadata
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para detectar anomalías
DROP TRIGGER IF EXISTS trigger_detect_anomaly ON agent_logs;
CREATE TRIGGER trigger_detect_anomaly
  AFTER INSERT ON agent_logs
  FOR EACH ROW
  WHEN (NEW.tipo_evento = 'error')
  EXECUTE FUNCTION detect_anomaly();

-- ============================================
-- MIGRACIÓN 004: Segmentación de Leads
-- ============================================

-- Agregar campo de segmentación a clients si no existe
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'clients' AND column_name = 'segmento'
  ) THEN
    ALTER TABLE clients ADD COLUMN segmento VARCHAR(50);
    
    -- Crear índice para búsquedas por segmento
    CREATE INDEX IF NOT EXISTS idx_clients_segmento ON clients(segmento);
    
    -- Comentario
    COMMENT ON COLUMN clients.segmento IS 'Segmento del lead: Interesado, Pago Fallido, Calificado, En Nurturing, Listo para Cierre, Descartado';
  END IF;
END $$;

-- ============================================
-- RLS Policies
-- ============================================

ALTER TABLE real_time_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE handoff_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE roi_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_closed_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE anomalies_detected ENABLE ROW LEVEL SECURITY;
ALTER TABLE autonomous_construction_log ENABLE ROW LEVEL SECURITY;

-- Policies: usuarios solo ven sus propios datos
DROP POLICY IF EXISTS "Users can view own metrics" ON real_time_metrics;
CREATE POLICY "Users can view own metrics" ON real_time_metrics
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own handoffs" ON handoff_requests;
CREATE POLICY "Users can view own handoffs" ON handoff_requests
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own ROI" ON roi_tracking;
CREATE POLICY "Users can view own ROI" ON roi_tracking
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own sales" ON ai_closed_sales;
CREATE POLICY "Users can view own sales" ON ai_closed_sales
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own anomalies" ON anomalies_detected;
CREATE POLICY "Users can view own anomalies" ON anomalies_detected
  FOR SELECT USING (auth.uid() = user_id);

-- ============================================
-- FIN DE MIGRACIONES
-- ============================================

-- Verificar que todo esté creado
DO $$
DECLARE
  table_count INTEGER;
  function_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO table_count
  FROM information_schema.tables 
  WHERE table_schema = 'public' 
    AND table_name IN (
      'real_time_metrics',
      'handoff_requests',
      'roi_tracking',
      'ai_closed_sales',
      'anomalies_detected',
      'autonomous_construction_log'
    );
  
  SELECT COUNT(*) INTO function_count
  FROM information_schema.routines 
  WHERE routine_schema = 'public' 
    AND routine_name IN (
      'update_roi_on_sale',
      'update_roi_on_lead',
      'get_aggregated_metrics'
    );
  
  RAISE NOTICE '✅ Tablas creadas: %', table_count;
  RAISE NOTICE '✅ Funciones creadas: %', function_count;
  
  IF table_count = 6 AND function_count = 3 THEN
    RAISE NOTICE '🎉 MIGRACIONES COMPLETADAS EXITOSAMENTE';
  ELSE
    RAISE WARNING '⚠️  Algunas migraciones pueden no haberse ejecutado correctamente';
  END IF;
END $$;












