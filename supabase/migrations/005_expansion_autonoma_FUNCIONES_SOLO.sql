-- ============================================
-- SOLO FUNCIONES RPC - Ejecutar si faltan
-- ============================================
-- Este archivo contiene SOLO las funciones RPC
-- que deben ejecutarse si la migración completa falló
-- en la creación de funciones
-- ============================================

-- ============================================
-- FUNCIÓN: Calcular Capacidad Cerebral Recuperada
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
  
  -- Calcular interrupciones evitadas (sprints completados)
  -- Cada sprint evita ~1 hora de trabajo basura
  v_interrupciones := v_sprints_completados;
  
  -- Estimar tareas de alto y bajo impacto
  SELECT 
    COALESCE(SUM(CASE WHEN metadata->>'impacto' = 'alto' THEN 1 ELSE 0 END), 0),
    COALESCE(SUM(CASE WHEN metadata->>'impacto' = 'bajo' THEN 1 ELSE 0 END), 0)
  INTO v_tareas_alto_impacto, v_tareas_bajo_impacto
  FROM focus_sprints
  WHERE user_id = p_user_id
    AND DATE(inicio_at) = p_fecha
    AND estado = 'completado'
    AND metadata IS NOT NULL;
  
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
  
  -- Insertar o actualizar métricas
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
-- FUNCIÓN: Obtener Interrupciones Batchadas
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
    ib.tipo_interrupcion::TEXT,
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
      WHEN 'alta' THEN 1
      WHEN 'media' THEN 2
      WHEN 'baja' THEN 3
      ELSE 4
    END,
    MAX(ib.recibido_at) DESC;
END;
$$ LANGUAGE plpgsql;

