-- ============================================
-- MIGRACIÓN 005: EXPANSIÓN AUTÓNOMA
-- Sistema de Referidos Viral, Focus Sprints, y Capacidad Cerebral
-- ============================================

-- ============================================
-- TABLA: referral_badges (Badges de Éxito - Modelo Hook)
-- ============================================
CREATE TABLE IF NOT EXISTS referral_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_id TEXT NOT NULL UNIQUE,
  codigo_referido TEXT UNIQUE NOT NULL,
  tipo_badge TEXT NOT NULL DEFAULT 'primera_victoria' CHECK (tipo_badge IN ('primera_victoria', 'cerebro_hierro', 'referido_activo')),
  monto_cobrado DECIMAL(10,2) DEFAULT 0,
  tiempo_activacion INTEGER, -- segundos para lograr la victoria
  badge_url TEXT NOT NULL,
  compartido BOOLEAN DEFAULT false,
  referidos_generados INTEGER DEFAULT 0,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_referral_badges_user_id ON referral_badges(user_id);
CREATE INDEX idx_referral_badges_codigo ON referral_badges(codigo_referido);
CREATE INDEX idx_referral_badges_tipo ON referral_badges(tipo_badge);

-- ============================================
-- TABLA: focus_sprints (Tracking de Focus Sprints 50/10)
-- ============================================
CREATE TABLE IF NOT EXISTS focus_sprints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sprint_number INTEGER NOT NULL, -- Número secuencial del sprint
  duracion_minutos INTEGER NOT NULL DEFAULT 50,
  descanso_minutos INTEGER NOT NULL DEFAULT 10,
  estado TEXT NOT NULL DEFAULT 'completado' CHECK (estado IN ('iniciado', 'completado', 'interrumpido', 'cancelado')),
  tareas_completadas INTEGER DEFAULT 0,
  tareas_planeadas TEXT[],
  interrupciones INTEGER DEFAULT 0,
  nivel_foco INTEGER CHECK (nivel_foco >= 0 AND nivel_foco <= 100), -- Autoevaluación del usuario
  notas TEXT,
  metadata JSONB DEFAULT '{}',
  inicio_at TIMESTAMPTZ NOT NULL,
  fin_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_focus_sprints_user_id ON focus_sprints(user_id);
CREATE INDEX idx_focus_sprints_sprint_number ON focus_sprints(user_id, sprint_number);
CREATE INDEX idx_focus_sprints_estado ON focus_sprints(estado);
CREATE INDEX idx_focus_sprints_inicio ON focus_sprints(user_id, inicio_at DESC);

-- ============================================
-- TABLA: brain_capacity_metrics (Métricas de Capacidad Cerebral)
-- ============================================
CREATE TABLE IF NOT EXISTS brain_capacity_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  fecha DATE NOT NULL DEFAULT CURRENT_DATE,
  
  -- Métricas de Focus Sprints
  sprints_completados INTEGER DEFAULT 0,
  horas_enfoque DECIMAL(5,2) DEFAULT 0,
  interrupciones_totales INTEGER DEFAULT 0,
  
  -- Métricas de Productividad
  productividad_incremento DECIMAL(5,2) DEFAULT 0, -- Porcentaje (26% típico)
  horas_recuperadas DECIMAL(5,2) DEFAULT 0, -- Horas de "trabajo basura" evitadas
  tareas_alto_impacto INTEGER DEFAULT 0, -- HITs (High Impact Tasks)
  tareas_bajo_impacto INTEGER DEFAULT 0, -- LITs (Low Impact Tasks) evitadas
  
  -- Métricas de Retención
  dias_consecutivos INTEGER DEFAULT 0,
  uso_total_minutos INTEGER DEFAULT 0,
  
  -- Cálculos automáticos
  capacidad_cerebral_recuperada DECIMAL(5,2) DEFAULT 0, -- Porcentaje
  tiempo_recuperado_horas DECIMAL(5,2) DEFAULT 0,
  
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, fecha)
);

CREATE INDEX idx_brain_capacity_user_date ON brain_capacity_metrics(user_id, fecha DESC);
CREATE INDEX idx_brain_capacity_user ON brain_capacity_metrics(user_id);

-- ============================================
-- TABLA: interruption_batch (Contenedor de Interrupciones)
-- Batching de notificaciones durante Focus Sprint
-- ============================================
CREATE TABLE IF NOT EXISTS interruption_batch (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  focus_sprint_id UUID REFERENCES focus_sprints(id) ON DELETE CASCADE,
  
  -- Información de la interrupción
  tipo_interrupcion TEXT NOT NULL CHECK (tipo_interrupcion IN ('whatsapp', 'email', 'notificacion', 'recordatorio')),
  origen TEXT, -- 'cliente', 'sistema', 'externo'
  contenido TEXT NOT NULL,
  prioridad TEXT DEFAULT 'normal' CHECK (prioridad IN ('baja', 'normal', 'alta', 'critica')),
  
  -- Estado del batching
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'procesado', 'enviado', 'archivado')),
  batchado BOOLEAN DEFAULT true, -- Si fue batchado o procesado inmediatamente
  
  -- Timing
  recibido_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  procesado_at TIMESTAMPTZ,
  enviado_at TIMESTAMPTZ,
  
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_interruption_batch_user ON interruption_batch(user_id);
CREATE INDEX idx_interruption_batch_sprint ON interruption_batch(focus_sprint_id);
CREATE INDEX idx_interruption_batch_estado ON interruption_batch(estado);
CREATE INDEX idx_interruption_batch_recibido ON interruption_batch(user_id, recibido_at DESC);

-- ============================================
-- FUNCIÓN: Calcular métricas de capacidad cerebral
-- ============================================
CREATE OR REPLACE FUNCTION calcular_capacidad_cerebral(
  p_user_id UUID,
  p_fecha DATE DEFAULT CURRENT_DATE
)
RETURNS brain_capacity_metrics AS $$
DECLARE
  v_sprints_completados INTEGER;
  v_horas_enfoque DECIMAL(5,2);
  v_interrupciones INTEGER;
  v_tareas_alto_impacto INTEGER;
  v_tareas_bajo_impacto INTEGER;
  v_dias_consecutivos INTEGER;
  v_capacidad_recuperada DECIMAL(5,2);
  v_tiempo_recuperado DECIMAL(5,2);
  v_metric brain_capacity_metrics;
BEGIN
  -- Calcular sprints completados hoy
  SELECT COUNT(*) INTO v_sprints_completados
  FROM focus_sprints
  WHERE user_id = p_user_id
    AND DATE(inicio_at) = p_fecha
    AND estado = 'completado';
  
  -- Calcular horas de enfoque (sprints completados * 50 min / 60)
  v_horas_enfoque := (v_sprints_completados * 50.0) / 60.0;
  
  -- Calcular interrupciones totales
  SELECT COALESCE(SUM(interrupciones), 0) INTO v_interrupciones
  FROM focus_sprints
  WHERE user_id = p_user_id
    AND DATE(inicio_at) = p_fecha;
  
  -- Calcular capacidad cerebral recuperada (26% incremento por uso del sistema)
  -- Basado en UC Berkeley: 26% de productividad recuperada
  v_capacidad_recuperada := LEAST(26.0 * (v_sprints_completados::DECIMAL / 5.0), 26.0);
  
  -- Calcular tiempo recuperado (horas de LITs evitadas)
  -- Asumiendo que cada sprint evita 1 hora de trabajo basura
  v_tiempo_recuperado := v_sprints_completados * 1.0;
  
  -- Calcular días consecutivos (desde última métrica)
  SELECT COALESCE(dias_consecutivos, 0) + 1 INTO v_dias_consecutivos
  FROM brain_capacity_metrics
  WHERE user_id = p_user_id
    AND fecha = p_fecha - INTERVAL '1 day'
  ORDER BY fecha DESC
  LIMIT 1;
  
  IF v_dias_consecutivos IS NULL THEN
    v_dias_consecutivos := 1;
  END IF;
  
  -- Insertar o actualizar métrica
  INSERT INTO brain_capacity_metrics (
    user_id,
    fecha,
    sprints_completados,
    horas_enfoque,
    interrupciones_totales,
    productividad_incremento,
    horas_recuperadas,
    capacidad_cerebral_recuperada,
    tiempo_recuperado_horas,
    dias_consecutivos,
    updated_at
  ) VALUES (
    p_user_id,
    p_fecha,
    v_sprints_completados,
    v_horas_enfoque,
    v_interrupciones,
    v_capacidad_recuperada,
    v_tiempo_recuperado,
    v_capacidad_recuperada,
    v_tiempo_recuperado,
    v_dias_consecutivos,
    NOW()
  )
  ON CONFLICT (user_id, fecha) 
  DO UPDATE SET
    sprints_completados = EXCLUDED.sprints_completados,
    horas_enfoque = EXCLUDED.horas_enfoque,
    interrupciones_totales = EXCLUDED.interrupciones_totales,
    productividad_incremento = EXCLUDED.productividad_incremento,
    horas_recuperadas = EXCLUDED.horas_recuperadas,
    capacidad_cerebral_recuperada = EXCLUDED.capacidad_cerebral_recuperada,
    tiempo_recuperado_horas = EXCLUDED.tiempo_recuperado_horas,
    dias_consecutivos = EXCLUDED.dias_consecutivos,
    updated_at = NOW()
  RETURNING * INTO v_metric;
  
  RETURN v_metric;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGER: Badge "Cerebro de Hierro" (5to Sprint)
-- Investment Loop - Aumenta costo de salida
-- ============================================
CREATE OR REPLACE FUNCTION trigger_badge_cerebro_hierro()
RETURNS TRIGGER AS $$
DECLARE
  v_sprint_count INTEGER;
  v_user_id UUID;
  v_badge_id TEXT;
  v_codigo_referido TEXT;
  v_badge_url TEXT;
BEGIN
  -- Solo procesar si el sprint fue completado
  IF NEW.estado = 'completado' AND (OLD.estado IS NULL OR OLD.estado != 'completado') THEN
    v_user_id := NEW.user_id;
    
    -- Contar sprints completados del usuario
    SELECT COUNT(*) INTO v_sprint_count
    FROM focus_sprints
    WHERE user_id = v_user_id
      AND estado = 'completado';
    
    -- Si es el 5to sprint, generar badge "Cerebro de Hierro"
    IF v_sprint_count = 5 THEN
      v_badge_id := 'badge-cerebro-hierro-' || gen_random_uuid()::TEXT;
      v_codigo_referido := 'REF-' || SUBSTRING(v_user_id::TEXT, 1, 8) || '-' || TO_CHAR(NOW(), 'YYYYMMDDHH24MISS');
      v_badge_url := COALESCE(current_setting('app.base_url', true), 'http://localhost:3000') || '/badge/' || v_codigo_referido;
      
      -- Insertar badge
      INSERT INTO referral_badges (
        user_id,
        badge_id,
        codigo_referido,
        tipo_badge,
        badge_url,
        metadata
      ) VALUES (
        v_user_id,
        v_badge_id,
        v_codigo_referido,
        'cerebro_hierro',
        v_badge_url,
        jsonb_build_object(
          'sprint_number', NEW.sprint_number,
          'sprints_completados', v_sprint_count,
          'fecha_obtencion', NOW()
        )
      )
      ON CONFLICT (codigo_referido) DO NOTHING;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_badge_cerebro_hierro
AFTER INSERT OR UPDATE ON focus_sprints
FOR EACH ROW
EXECUTE FUNCTION trigger_badge_cerebro_hierro();

-- ============================================
-- TRIGGER: Actualizar métricas de capacidad cerebral
-- ============================================
CREATE OR REPLACE FUNCTION trigger_actualizar_capacidad_cerebral()
RETURNS TRIGGER AS $$
BEGIN
  -- Actualizar métricas cuando se completa un sprint
  IF NEW.estado = 'completado' AND (OLD.estado IS NULL OR OLD.estado != 'completado') THEN
    PERFORM calcular_capacidad_cerebral(NEW.user_id, DATE(NEW.inicio_at));
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_actualizar_capacidad_cerebral
AFTER INSERT OR UPDATE ON focus_sprints
FOR EACH ROW
EXECUTE FUNCTION trigger_actualizar_capacidad_cerebral();

-- ============================================
-- FUNCIÓN: Obtener resumen de interrupciones batchadas
-- ============================================
CREATE OR REPLACE FUNCTION obtener_interrupciones_batchadas(
  p_user_id UUID,
  p_sprint_id UUID DEFAULT NULL
)
RETURNS TABLE (
  tipo_interrupcion TEXT,
  cantidad INTEGER,
  prioridad TEXT,
  ultima_interrupcion TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ib.tipo_interrupcion,
    COUNT(*)::INTEGER as cantidad,
    MAX(ib.prioridad)::TEXT as prioridad,
    MAX(ib.recibido_at) as ultima_interrupcion
  FROM interruption_batch ib
  WHERE ib.user_id = p_user_id
    AND ib.estado = 'pendiente'
    AND ib.batchado = true
    AND (p_sprint_id IS NULL OR ib.focus_sprint_id = p_sprint_id)
  GROUP BY ib.tipo_interrupcion
  ORDER BY 
    CASE MAX(ib.prioridad)
      WHEN 'critica' THEN 1
      WHEN 'alta' THEN 2
      WHEN 'normal' THEN 3
      WHEN 'baja' THEN 4
    END;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- COMENTARIOS Y DOCUMENTACIÓN
-- ============================================
COMMENT ON TABLE referral_badges IS 'Badges de éxito para sistema de referidos viral - Modelo Hook';
COMMENT ON TABLE focus_sprints IS 'Tracking de Focus Sprints 50/10 para recuperación de capacidad cerebral';
COMMENT ON TABLE brain_capacity_metrics IS 'Métricas de capacidad cerebral recuperada basadas en UC Berkeley (26% incremento)';
COMMENT ON TABLE interruption_batch IS 'Contenedor de interrupciones durante Focus Sprint para batching de notificaciones';

COMMENT ON FUNCTION calcular_capacidad_cerebral IS 'Calcula métricas de capacidad cerebral recuperada basadas en sprints completados';
COMMENT ON FUNCTION trigger_badge_cerebro_hierro IS 'Genera badge "Cerebro de Hierro" cuando se completa el 5to sprint (Investment Loop)';
COMMENT ON FUNCTION trigger_actualizar_capacidad_cerebral IS 'Actualiza métricas de capacidad cerebral cuando se completa un sprint';
COMMENT ON FUNCTION obtener_interrupciones_batchadas IS 'Obtiene resumen de interrupciones pendientes para mostrar al finalizar sprint';








