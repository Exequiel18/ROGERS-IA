-- ============================================
-- FUNCIONES FINALES CORREGIDAS - NOMBRES EXACTOS
-- Basado en los nombres reales de columnas detectados
-- ============================================

DROP FUNCTION IF EXISTS calcular_capacidad_cerebral(UUID, DATE);
DROP FUNCTION IF EXISTS obtener_interrupciones_batchadas(UUID, UUID);

-- ============================================
-- FUNCIÓN 1: Calcular Capacidad Cerebral Recuperada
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
  v_dias_consecutivos INTEGER;
  v_capacidad_recuperada DECIMAL(5,2);
  v_tiempo_recuperado DECIMAL(5,2);
  v_metric brain_capacity_metrics;
BEGIN
  -- Calcular sprints completados hoy
  -- Usando "terminado" = true en lugar de estado = 'completado'
  SELECT COUNT(*) INTO v_sprints_completados
  FROM focus_sprints
  WHERE "ID de usuario" = p_user_id
    AND DATE("comenzó_en") = p_fecha
    AND terminado = true;
  
  -- Calcular horas de enfoque
  v_horas_enfoque := (v_sprints_completados * 50.0) / 60.0;
  
  -- Calcular interrupciones totales
  SELECT COALESCE(SUM("número de interrupcio"), 0) INTO v_interrupciones
  FROM focus_sprints
  WHERE "ID de usuario" = p_user_id
    AND DATE("comenzó_en") = p_fecha;
  
  -- Calcular capacidad cerebral recuperada (26% incremento)
  v_capacidad_recuperada := LEAST(26.0 * (v_sprints_completados::DECIMAL / 5.0), 26.0);
  v_tiempo_recuperado := v_sprints_completados * 1.0;
  
  -- Calcular días consecutivos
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
    user_id, fecha, sprints_completados, horas_enfoque,
    interrupciones_totales, productividad_incremento,
    horas_recuperadas, capacidad_cerebral_recuperada,
    tiempo_recuperado_horas, dias_consecutivos, updated_at
  ) VALUES (
    p_user_id, p_fecha, v_sprints_completados, v_horas_enfoque,
    v_interrupciones, v_capacidad_recuperada, v_tiempo_recuperado,
    v_capacidad_recuperada, v_tiempo_recuperado, v_dias_consecutivos, NOW()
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
-- FUNCIÓN 2: Obtener Interrupciones Batchadas
-- Nota: interruption_batch no tiene columna "estado" ni "batchado" visible
-- Usaremos "clave_de_lote" como indicador de batching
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
    ib.fuente::TEXT as tipo_interrupcion,
    COUNT(*)::INTEGER as cantidad,
    'normal'::TEXT as prioridad,  -- No hay columna prioridad visible
    MAX(ib."ocurrió_en") as ultima_interrupcion
  FROM interruption_batch ib
  WHERE ib."ID de usuario" = p_user_id
    AND ib."clave_de_lote" IS NOT NULL  -- Usar clave_de_lote como indicador de batching
    AND (p_sprint_id IS NULL OR ib.id_de_sprint = p_sprint_id)
  GROUP BY ib.fuente
  ORDER BY MAX(ib."ocurrió_en") DESC;
END;
$$ LANGUAGE plpgsql;








