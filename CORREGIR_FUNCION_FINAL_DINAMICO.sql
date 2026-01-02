-- ============================================
-- CORRECCIÓN FINAL: calcular_capacidad_cerebral
-- Versión dinámica que detecta nombres de columnas automáticamente
-- ============================================

DROP FUNCTION IF EXISTS calcular_capacidad_cerebral(UUID, DATE);

DO $$
DECLARE
  -- Variables para nombres de columnas
  v_fs_user_id TEXT;
  v_fs_inicio TEXT;
  v_fs_fin TEXT;
  v_fs_estado TEXT;
  v_ib_user_id TEXT;
  v_ib_recibido TEXT;
  v_sql TEXT;
BEGIN
  -- Obtener nombres de columnas de focus_sprints
  SELECT quote_ident(column_name) INTO v_fs_user_id
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'focus_sprints'
    AND (column_name ILIKE '%user%' OR column_name ILIKE '%usuario%')
  ORDER BY CASE WHEN column_name = 'user_id' THEN 1 ELSE 2 END
  LIMIT 1;

  SELECT quote_ident(column_name) INTO v_fs_inicio
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'focus_sprints'
    AND (column_name ILIKE '%inicio%' OR column_name ILIKE '%start%' OR column_name = 'inicio_at')
  ORDER BY CASE 
    WHEN column_name = 'inicio_at' THEN 1 
    WHEN column_name = 'start_time' THEN 2 
    ELSE 3 
  END
  LIMIT 1;

  SELECT quote_ident(column_name) INTO v_fs_fin
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'focus_sprints'
    AND (column_name ILIKE '%fin%' OR column_name ILIKE '%end%' OR column_name = 'fin_at')
  ORDER BY CASE 
    WHEN column_name = 'fin_at' THEN 1 
    WHEN column_name = 'end_time' THEN 2 
    ELSE 3 
  END
  LIMIT 1;

  -- Buscar columna de estado/completado
  SELECT quote_ident(column_name) INTO v_fs_estado
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'focus_sprints'
    AND (column_name ILIKE '%estado%' 
         OR column_name ILIKE '%completed%' 
         OR column_name ILIKE '%terminado%')
  ORDER BY CASE 
    WHEN column_name = 'estado' THEN 1
    WHEN column_name = 'completed_successfully' THEN 2
    WHEN column_name = 'completed' THEN 3
    ELSE 4
  END
  LIMIT 1;

  -- Obtener nombres de interruption_batch
  SELECT quote_ident(column_name) INTO v_ib_user_id
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'interruption_batch'
    AND (column_name ILIKE '%user%' OR column_name ILIKE '%usuario%')
  ORDER BY CASE WHEN column_name = 'user_id' THEN 1 ELSE 2 END
  LIMIT 1;

  SELECT quote_ident(column_name) INTO v_ib_recibido
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'interruption_batch'
    AND (column_name ILIKE '%recibido%' OR column_name ILIKE '%batched%' OR column_name ILIKE '%created%')
  ORDER BY CASE 
    WHEN column_name = 'recibido_at' THEN 1
    WHEN column_name = 'batched_at' THEN 2
    ELSE 3
  END
  LIMIT 1;

  -- Valores por defecto si no se encuentran
  v_fs_user_id := COALESCE(v_fs_user_id, 'user_id');
  v_fs_inicio := COALESCE(v_fs_inicio, 'inicio_at');
  v_fs_fin := COALESCE(v_fs_fin, 'fin_at');
  v_fs_estado := COALESCE(v_fs_estado, 'estado');
  v_ib_user_id := COALESCE(v_ib_user_id, 'user_id');
  v_ib_recibido := COALESCE(v_ib_recibido, 'recibido_at');

  -- Construir función dinámicamente
  v_sql := format('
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
  -- Obtener sprints completados y minutos de enfoque
  SELECT 
    COALESCE(COUNT(*) FILTER (WHERE %I = ''completado''), 0),
    COALESCE(SUM(
      CASE 
        WHEN %I IS NOT NULL AND %I IS NOT NULL
        THEN EXTRACT(EPOCH FROM (%I - %I)) / 60
        ELSE 50.0
      END
    )::INTEGER, 0)
  INTO v_sprints_completados, v_minutos_enfoque
  FROM focus_sprints
  WHERE %I = p_user_id
    AND DATE(%I) = p_fecha
    AND %I = ''completado'';

  -- Calcular capacidad recuperada (26%% máximo)
  v_capacidad_recuperada := LEAST(26.0 * (v_sprints_completados::NUMERIC / 5.0), 26.0);

  -- Calcular LITs evitados
  SELECT COALESCE(COUNT(*), 0)
  INTO v_lits_evitados
  FROM interruption_batch
  WHERE %I = p_user_id
    AND DATE(%I) = p_fecha
    AND estado = ''pendiente''
    AND batchado = true;

  RETURN QUERY SELECT 
    v_capacidad_recuperada,
    v_minutos_enfoque,
    v_lits_evitados,
    v_sprints_completados;
END;
$func$;
  ', 
    v_fs_estado, v_fs_fin, v_fs_inicio, v_fs_fin, v_fs_inicio,
    v_fs_user_id, v_fs_inicio, v_fs_estado,
    v_ib_user_id, v_ib_recibido
  );

  EXECUTE v_sql;

  RAISE NOTICE 'Función calcular_capacidad_cerebral creada con columnas:';
  RAISE NOTICE '  focus_sprints: user_id=%, inicio=%, fin=%, estado=%', 
    v_fs_user_id, v_fs_inicio, v_fs_fin, v_fs_estado;
  RAISE NOTICE '  interruption_batch: user_id=%, recibido=%', 
    v_ib_user_id, v_ib_recibido;
END $$;

-- Verificar
SELECT 'Función calcular_capacidad_cerebral corregida dinámicamente' as status;








