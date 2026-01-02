-- ============================================
-- PASO 1: OBTENER NOMBRES EXACTOS DE COLUMNAS
-- Ejecutar primero este bloque
-- ============================================

-- Para focus_sprints (TODAS las columnas)
SELECT 
  quote_ident(column_name) as nombre_para_sql,
  column_name as nombre_original,
  data_type,
  ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'focus_sprints'
ORDER BY ordinal_position;

-- Para interruption_batch (TODAS las columnas)
SELECT 
  quote_ident(column_name) as nombre_para_sql,
  column_name as nombre_original,
  data_type,
  ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'interruption_batch'
ORDER BY ordinal_position;

-- ============================================
-- PASO 2: DESPUÉS DE OBTENER LOS RESULTADOS
-- Pegar los resultados arriba y Cursor generará
-- las funciones finales con los nombres exactos
-- ============================================








