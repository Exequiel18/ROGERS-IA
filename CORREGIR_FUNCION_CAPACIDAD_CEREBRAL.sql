-- ============================================
-- CORRECCIÓN: calcular_capacidad_cerebral
-- Usa las columnas correctas de interruption_batch
-- ============================================

DROP FUNCTION IF EXISTS calcular_capacidad_cerebral(UUID, DATE);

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
  v_fs_user_id TEXT;
  v_fs_start_time TEXT;
  v_fs_end_time TEXT;
  v_fs_completed TEXT;
  v_ib_user_id TEXT;
  v_ib_recibido TEXT;
BEGIN
  -- Obtener nombres de columnas dinámicamente
  SELECT quote_ident(column_name) INTO v_fs_user_id
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'focus_sprints'
    AND (column_name ILIKE '%usuario%' OR column_name ILIKE '%user%')
  ORDER BY CASE WHEN column_name = 'user_id' THEN 1 ELSE 2 END
  LIMIT 1;

  SELECT quote_ident(column_name) INTO v_fs_start_time
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'focus_sprints'
    AND (column_name ILIKE '%inicio%' OR column_name ILIKE '%start%' OR column_name = 'inicio_at')
  ORDER BY CASE WHEN column_name = 'inicio_at' THEN 1 WHEN column_name = 'start_time' THEN 2 ELSE 3 END
  LIMIT 1;

  SELECT quote_ident(column_name) INTO v_fs_end_time
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'focus_sprints'
    AND (column_name ILIKE '%fin%' OR column_name ILIKE '%end%' OR column_name = 'fin_at')
  ORDER BY CASE WHEN column_name = 'fin_at' THEN 1 WHEN column_name = 'end_time' THEN 2 ELSE 3 END
  LIMIT 1;

  SELECT quote_ident(column_name) INTO v_fs_completed
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'focus_sprints'
    AND (column_name ILIKE '%estado%' OR column_name ILIKE '%completed%')
  ORDER BY CASE WHEN column_name = 'estado' THEN 1 WHEN column_name = 'completed_successfully' THEN 2 ELSE 3 END
  LIMIT 1;

  SELECT quote_ident(column_name) INTO v_ib_user_id
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'interruption_batch'
    AND (column_name ILIKE '%usuario%' OR column_name ILIKE '%user%')
  ORDER BY CASE WHEN column_name = 'user_id' THEN 1 ELSE 2 END
  LIMIT 1;

  SELECT quote_ident(column_name) INTO v_ib_recibido
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'interruption_batch'
    AND (column_name ILIKE '%recibido%' OR column_name ILIKE '%batched%' OR column_name ILIKE '%created%')
  ORDER BY CASE WHEN column_name = 'recibido_at' THEN 1 WHEN column_name = 'batched_at' THEN 2 ELSE 3 END
  LIMIT 1;

  -- Valores por defecto
  v_fs_user_id := COALESCE(v_fs_user_id, 'user_id');
  v_fs_start_time := COALESCE(v_fs_start_time, 'inicio_at');
  v_fs_end_time := COALESCE(v_fs_end_time, 'fin_at');
  v_fs_completed := COALESCE(v_fs_completed, 'estado');
  v_ib_user_id := COALESCE(v_ib_user_id, 'user_id');
  v_ib_recibido := COALESCE(v_ib_recibido, 'recibido_at');

  -- Construir y ejecutar query dinámico para focus_sprints
  EXECUTE format('
    SELECT 
      COALESCE(COUNT(*) FILTER (WHERE %I = ''completado''), 0),
      COALESCE(SUM(
        CASE 
          WHEN %I IS NOT NULL AND %I IS NOT NULL
          THEN EXTRACT(EPOCH FROM (%I - %I)) / 60
          ELSE 50.0
        END
      )::INTEGER, 0)
    FROM focus_sprints
    WHERE %I = $1
      AND DATE(%I) = $2
      AND %I = ''completado''
  ', 
    v_fs_completed, v_fs_end_time, v_fs_start_time, v_fs_end_time, v_fs_start_time,
    v_fs_user_id, v_fs_start_time, v_fs_completed
  ) USING p_user_id, p_fecha
  INTO v_sprints_completados, v_minutos_enfoque;

  -- Calcular capacidad recuperada (26% máximo)
  v_capacidad_recuperada := LEAST(26.0 * (v_sprints_completados::NUMERIC / 5.0), 26.0);

  -- Calcular LITs evitados (interrupciones batchadas pendientes del día)
  EXECUTE format('
    SELECT COALESCE(COUNT(*), 0)
    FROM interruption_batch
    WHERE %I = $1
      AND DATE(%I) = $2
      AND estado = ''pendiente''
      AND batchado = true
  ', v_ib_user_id, v_ib_recibido)
  USING p_user_id, p_fecha
  INTO v_lits_evitados;

  RETURN QUERY SELECT 
    v_capacidad_recuperada,
    v_minutos_enfoque,
    v_lits_evitados,
    v_sprints_completados;
END;
$$;

-- Verificar función
SELECT 'Función calcular_capacidad_cerebral corregida exitosamente' as status;








