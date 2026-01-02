-- ============================================
-- FUNCIONES AUTO-GENERADAS DINÁMICAMENTE
-- Este SQL obtiene los nombres de columnas automáticamente
-- y genera las funciones con los nombres exactos
-- ============================================

DO $$
DECLARE
  -- Variables para nombres de columnas de focus_sprints
  v_fs_user_id TEXT;
  v_fs_start_time TEXT;
  v_fs_end_time TEXT;
  v_fs_completed TEXT;
  
  -- Variables para nombres de columnas de interruption_batch
  v_ib_user_id TEXT;
  v_ib_source TEXT;
  v_ib_batched_at TEXT;
  v_ib_message TEXT;
  v_ib_session_id TEXT;
  
  -- SQL para construir funciones
  v_sql_func1 TEXT;
  v_sql_func2 TEXT;
BEGIN
  -- Obtener nombres de columnas de focus_sprints
  SELECT quote_ident(column_name) INTO v_fs_user_id
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'focus_sprints'
    AND (column_name ILIKE '%usuario%' OR column_name ILIKE '%user%')
  ORDER BY 
    CASE WHEN column_name = 'user_id' THEN 1 ELSE 2 END
  LIMIT 1;

  SELECT quote_ident(column_name) INTO v_fs_start_time
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'focus_sprints'
    AND (column_name ILIKE '%inicio%' OR column_name ILIKE '%start%' OR column_name ILIKE '%comenzó%')
  ORDER BY 
    CASE WHEN column_name = 'start_time' THEN 1 ELSE 2 END
  LIMIT 1;

  SELECT quote_ident(column_name) INTO v_fs_end_time
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'focus_sprints'
    AND (column_name ILIKE '%fin%' OR column_name ILIKE '%end%')
  ORDER BY 
    CASE WHEN column_name = 'end_time' THEN 1 ELSE 2 END
  LIMIT 1;

  SELECT quote_ident(column_name) INTO v_fs_completed
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'focus_sprints'
    AND (column_name ILIKE '%terminado%' OR column_name ILIKE '%completed%' OR column_name ILIKE '%fin%')
  ORDER BY 
    CASE WHEN column_name = 'completed_successfully' THEN 1
         WHEN column_name = 'completed' THEN 2
         ELSE 3 END
  LIMIT 1;

  -- Obtener nombres de columnas de interruption_batch
  SELECT quote_ident(column_name) INTO v_ib_user_id
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'interruption_batch'
    AND (column_name ILIKE '%usuario%' OR column_name ILIKE '%user%')
  ORDER BY 
    CASE WHEN column_name = 'user_id' THEN 1 ELSE 2 END
  LIMIT 1;

  SELECT quote_ident(column_name) INTO v_ib_source
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'interruption_batch'
    AND (column_name ILIKE '%fuente%' OR column_name ILIKE '%source%')
  ORDER BY 
    CASE WHEN column_name = 'source_app' THEN 1 ELSE 2 END
  LIMIT 1;

  SELECT quote_ident(column_name) INTO v_ib_batched_at
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'interruption_batch'
    AND (column_name ILIKE '%ocurri%' OR column_name ILIKE '%batched%' OR column_name ILIKE '%created%')
  ORDER BY 
    CASE WHEN column_name = 'batched_at' THEN 1
         WHEN column_name LIKE '%created%' THEN 2
         ELSE 3 END
  LIMIT 1;

  SELECT quote_ident(column_name) INTO v_ib_message
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'interruption_batch'
    AND (column_name ILIKE '%mensaje%' OR column_name ILIKE '%message%' OR column_name ILIKE '%content%')
  ORDER BY 
    CASE WHEN column_name = 'message_content' THEN 1 ELSE 2 END
  LIMIT 1;

  SELECT quote_ident(column_name) INTO v_ib_session_id
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'interruption_batch'
    AND (column_name ILIKE '%sprint%' OR column_name ILIKE '%session%' OR column_name ILIKE '%focus%')
  ORDER BY 
    CASE WHEN column_name = 'focus_session_id' THEN 1 ELSE 2 END
  LIMIT 1;

  -- Usar valores por defecto si no se encontraron
  v_fs_user_id := COALESCE(v_fs_user_id, 'user_id');
  v_fs_start_time := COALESCE(v_fs_start_time, 'start_time');
  v_fs_end_time := COALESCE(v_fs_end_time, 'end_time');
  v_fs_completed := COALESCE(v_fs_completed, 'completed_successfully');
  
  v_ib_user_id := COALESCE(v_ib_user_id, 'user_id');
  v_ib_source := COALESCE(v_ib_source, 'source_app');
  v_ib_batched_at := COALESCE(v_ib_batched_at, 'batched_at');
  v_ib_message := COALESCE(v_ib_message, 'message_content');
  v_ib_session_id := COALESCE(v_ib_session_id, 'focus_session_id');

  -- Construir función 1: calcular_capacidad_cerebral
  v_sql_func1 := '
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
  AS $func$
  DECLARE
    v_minutos_enfoque INTEGER := 0;
    v_sprints_completados INTEGER := 0;
    v_capacidad_recuperada NUMERIC := 0;
    v_lits_evitados INTEGER := 0;
  BEGIN
    -- Obtener sprints completados y minutos de enfoque del día
    SELECT 
      COALESCE(COUNT(*) FILTER (WHERE ' || v_fs_completed || ' = true), 0),
      COALESCE(SUM(
        CASE 
          WHEN ' || v_fs_end_time || ' IS NOT NULL AND ' || v_fs_start_time || ' IS NOT NULL
          THEN EXTRACT(EPOCH FROM (' || v_fs_end_time || ' - ' || v_fs_start_time || ')) / 60
          ELSE 50.0
        END
      )::INTEGER, 0)
    INTO v_sprints_completados, v_minutos_enfoque
    FROM focus_sprints
    WHERE ' || v_fs_user_id || ' = p_user_id
      AND DATE(' || v_fs_start_time || ') = p_fecha
      AND ' || v_fs_completed || ' = true;

    -- Calcular capacidad recuperada (26% máximo)
    v_capacidad_recuperada := LEAST(26.0 * (v_sprints_completados::NUMERIC / 5.0), 26.0);

    -- Calcular LITs evitados
    SELECT COALESCE(COUNT(*), 0)
    INTO v_lits_evitados
    FROM interruption_batch
    WHERE ' || v_ib_user_id || ' = p_user_id
      AND DATE(' || v_ib_batched_at || ') = p_fecha
      AND released_at IS NULL;

    RETURN QUERY SELECT 
      v_capacidad_recuperada,
      v_minutos_enfoque,
      v_lits_evitados,
      v_sprints_completados;
  END;
  $func$;';

  -- Construir función 2: obtener_interrupciones_batchadas
  v_sql_func2 := '
  DROP FUNCTION IF EXISTS obtener_interrupciones_batchadas(UUID, UUID);
  
  CREATE OR REPLACE FUNCTION obtener_interrupciones_batchadas(
    p_user_id UUID,
    p_focus_session_id UUID
  )
  RETURNS TABLE (
    mensaje TEXT,
    fuente_app TEXT,
    ocurrio_en TIMESTAMPTZ
  )
  LANGUAGE plpgsql
  AS $func$
  BEGIN
    RETURN QUERY
    SELECT 
      ib.' || v_ib_message || '::TEXT as mensaje,
      ib.' || v_ib_source || '::TEXT as fuente_app,
      ib.' || v_ib_batched_at || ' as ocurrio_en
    FROM interruption_batch ib
    WHERE ib.' || v_ib_user_id || ' = p_user_id
      AND (ib.' || v_ib_session_id || ' = p_focus_session_id OR p_focus_session_id IS NULL)
      AND ib.' || v_ib_batched_at || ' IS NOT NULL
      AND ib.released_at IS NULL
    ORDER BY ib.' || v_ib_batched_at || ' ASC;
  END;
  $func$;';

  -- Ejecutar las funciones
  EXECUTE v_sql_func1;
  EXECUTE v_sql_func2;

  RAISE NOTICE 'Funciones creadas exitosamente';
  RAISE NOTICE 'Columnas utilizadas - focus_sprints: user_id=%, start_time=%, end_time=%, completed=%', 
    v_fs_user_id, v_fs_start_time, v_fs_end_time, v_fs_completed;
  RAISE NOTICE 'Columnas utilizadas - interruption_batch: user_id=%, source=%, batched_at=%, message=%, session_id=%', 
    v_ib_user_id, v_ib_source, v_ib_batched_at, v_ib_message, v_ib_session_id;
END $$;

-- Verificar que las funciones se crearon
SELECT 
  routine_name,
  routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN ('calcular_capacidad_cerebral', 'obtener_interrupciones_batchadas')
ORDER BY routine_name;

