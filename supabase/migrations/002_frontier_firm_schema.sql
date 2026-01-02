-- Esquema para Frontier Firm - Rogers IA
-- Sistema operado íntegramente por agentes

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

CREATE INDEX idx_real_time_metrics_user_timestamp ON real_time_metrics(user_id, timestamp DESC);
CREATE INDEX idx_real_time_metrics_type ON real_time_metrics(metric_type);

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

CREATE INDEX idx_handoff_requests_status ON handoff_requests(status);
CREATE INDEX idx_handoff_requests_user ON handoff_requests(user_id);
CREATE INDEX idx_handoff_requests_priority ON handoff_requests(priority, status);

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
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_roi_tracking_user_period ON roi_tracking(user_id, period_start DESC);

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

CREATE INDEX idx_ai_closed_sales_user ON ai_closed_sales(user_id);
CREATE INDEX idx_ai_closed_sales_status ON ai_closed_sales(status);
CREATE INDEX idx_ai_closed_sales_date ON ai_closed_sales(created_at DESC);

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

CREATE INDEX idx_anomalies_user ON anomalies_detected(user_id);
CREATE INDEX idx_anomalies_resolved ON anomalies_detected(resolved, severity);
CREATE INDEX idx_anomalies_type ON anomalies_detected(anomaly_type);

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

CREATE INDEX idx_construction_log_agent ON autonomous_construction_log(agent_role);
CREATE INDEX idx_construction_log_success ON autonomous_construction_log(success, created_at DESC);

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
      NEW.mensaje_usuario || ' - Error: ' || COALESCE(NEW.metadata->>'error', 'Unknown'),
      NEW.metadata
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para detectar anomalías
CREATE TRIGGER trigger_detect_anomaly
  AFTER INSERT ON agent_logs
  FOR EACH ROW
  WHEN (NEW.tipo_evento = 'error')
  EXECUTE FUNCTION detect_anomaly();

-- RLS Policies
ALTER TABLE real_time_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE handoff_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE roi_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_closed_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE anomalies_detected ENABLE ROW LEVEL SECURITY;
ALTER TABLE autonomous_construction_log ENABLE ROW LEVEL SECURITY;

-- Policies: usuarios solo ven sus propios datos
CREATE POLICY "Users can view own metrics" ON real_time_metrics
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view own handoffs" ON handoff_requests
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view own ROI" ON roi_tracking
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view own sales" ON ai_closed_sales
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view own anomalies" ON anomalies_detected
  FOR SELECT USING (auth.uid() = user_id);












