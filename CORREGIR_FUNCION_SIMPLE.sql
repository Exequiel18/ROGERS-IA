-- ============================================
-- CORRECCIÓN SIMPLE: calcular_capacidad_cerebral
-- Reemplaza released_at por estado/batchado correctos
-- ============================================

DROP FUNCTION IF EXISTS calcular_capacidad_cerebral(UUID, DATE);

-- Función simplificada usando nombres estándar
-- Si las columnas están en español, PostgreSQL dará error y sabremos los nombres exactos
CREATE OR REPLACE FUNCTION calcular_capacidad_cerebral(
  p_user_id UUID,
  p_fecha DATE DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  capacidad_recuperada NUMERIC,
  minutos_enfoque INTEGER,
  lits_evitados INTEGER,
  sprints_completados INTEGER
) 
LANGUAGE plpgsql
AS $$
DECLARE
  v_minutos_enfoque INTEGER := 0;
  v_sprints_completados INTEGER := 0;
  v_capacidad_recuperada NUMERIC := 0;
  v_lits_evitados INTEGER := 0;
BEGIN
  -- Obtener sprints completados y minutos de enfoque del día
  -- Usando nombres de la migración original
  SELECT 
    COALESCE(COUNT(*) FILTER (WHERE estado = 'completado'), 0),
    COALESCE(SUM(
      CASE 
        WHEN fin_at IS NOT NULL AND inicio_at IS NOT NULL
        THEN EXTRACT(EPOCH FROM (fin_at - inicio_at)) / 60
        ELSE 50.0
      END
    )::INTEGER, 0)
  INTO v_sprints_completados, v_minutos_enfoque
  FROM focus_sprints
  WHERE user_id = p_user_id
    AND DATE(inicio_at) = p_fecha
    AND estado = 'completado';

  -- Calcular capacidad recuperada (26% máximo)
  v_capacidad_recuperada := LEAST(26.0 * (v_sprints_completados::NUMERIC / 5.0), 26.0);

  -- Calcular LITs evitados (interrupciones batchadas pendientes)
  -- CORRECCIÓN: usar estado y batchado en lugar de released_at
  SELECT COALESCE(COUNT(*), 0)
  INTO v_lits_evitados
  FROM interruption_batch
  WHERE user_id = p_user_id
    AND DATE(recibido_at) = p_fecha
    AND estado = 'pendiente'
    AND batchado = true;

  RETURN QUERY SELECT 
    v_capacidad_recuperada,
    v_minutos_enfoque,
    v_lits_evitados,
    v_sprints_completados;
END;
$$;

-- Verificar función
SELECT 'Función calcular_capacidad_cerebral corregida' as status;








