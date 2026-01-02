-- ============================================
-- OBTENER TODAS LAS COLUMNAS EXACTAS
-- Ejecutar en Supabase SQL Editor
-- Pegar TODOS los resultados aquí para Cursor
-- ============================================

-- FOCUS_SPRINTS - TODAS las columnas
SELECT 
  quote_ident(column_name) as nombre_para_sql,
  column_name as nombre_original,
  data_type,
  ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'focus_sprints'
ORDER BY ordinal_position;

-- INTERRUPTION_BATCH - TODAS las columnas
SELECT 
  quote_ident(column_name) as nombre_para_sql,
  column_name as nombre_original,
  data_type,
  ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'interruption_batch'
ORDER BY ordinal_position;








