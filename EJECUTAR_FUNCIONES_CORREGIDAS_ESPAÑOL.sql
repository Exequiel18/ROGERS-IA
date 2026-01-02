-- ============================================
-- FUNCIONES RPC CORREGIDAS - NOMBRES EN ESPAÑOL
-- Ejecutar en Supabase SQL Editor
-- ============================================

-- Primero eliminar funciones si existen (para recrearlas limpias)
DROP FUNCTION IF EXISTS calcular_capacidad_cerebral(UUID, DATE);
DROP FUNCTION IF EXISTS obtener_interrupciones_batchadas(UUID, UUID);

-- ============================================
-- FUNCIÓN 1: Calcular Capacidad Cerebral Recuperada
-- NOTA: Necesito confirmar los nombres exactos de columnas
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
  -- NOTA: Necesito confirmar el nombre de la columna de estado
  SELECT COUNT(*) INTO v_sprints_completados
  FROM public.focus_sprints
  WHERE "ID de usuario" = p_user_id
    AND DATE("comenzó_en") = p_fecha
    AND estado = 'completado';  -- Necesito confirmar nombre de columna y valor
  
  -- Calcular horas de enfoque (sprints completados * 50 min / 60)
  v_horas_enfoque := (v_sprints_completados * 50.0) / 60.0;
  
  -- Calcular interrupciones totales
  -- NOTA: Necesito confirmar el nombre exacto de la columna
  SELECT COALESCE(SUM("número de interrupcio"), 0) INTO v_interrupciones
  FROM public.focus_sprints
  WHERE "ID de usuario" = p_user_id
    AND DATE("comenzó_en") = p_fecha;
  
  -- Calcular capacidad cerebral recuperada (26% incremento)
  v_capacidad_recuperada := LEAST(26.0 * (v_sprints_completados::DECIMAL / 5.0), 26.0);
  
  -- Calcular tiempo recuperado
  v_tiempo_recuperado := v_sprints_completados * 1.0;
  
  -- Calcular días consecutivos
  SELECT COALESCE(dias_consecutivos, 0) + 1 INTO v_dias_consecutivos
  FROM public.brain_capacity_metrics
  WHERE user_id = p_user_id
    AND fecha = p_fecha - INTERVAL '1 day'
  ORDER BY fecha DESC
  LIMIT 1;
  
  IF v_dias_consecutivos IS NULL THEN
    v_dias_consecutivos := 1;
  END IF;
  
  -- Insertar o actualizar métrica
  INSERT INTO public.brain_capacity_metrics (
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
-- FUNCIÓN 2: Obtener Interrupciones Batchadas
-- NOTA: Necesito confirmar los nombres exactos de columnas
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
    'normal'::TEXT as prioridad,  -- Necesito confirmar si existe columna prioridad
    MAX(ib."ocurrió_en") as ultima_interrupcion
  FROM public.interruption_batch ib
  WHERE ib."ID de usuario" = p_user_id
    AND ib.estado = 'pendiente'  -- Necesito confirmar nombre de columna
    AND ib.batchado = true  -- Necesito confirmar nombre de columna
    AND (p_sprint_id IS NULL OR ib.id_de_sprint = p_sprint_id)
  GROUP BY ib.fuente
  ORDER BY MAX(ib."ocurrió_en") DESC;
END;
$$ LANGUAGE plpgsql;








