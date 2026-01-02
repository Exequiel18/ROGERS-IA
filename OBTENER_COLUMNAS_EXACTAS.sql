-- ============================================
-- OBTENER TODAS LAS COLUMNAS EXACTAS
-- Ejecutar en Supabase SQL Editor
-- ============================================

-- FOCUS_SPRINTS
SELECT 
  quote_ident(column_name) as nombre_para_sql,
  column_name as nombre_original,
  data_type,
  ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'focus_sprints'
ORDER BY ordinal_position;

-- INTERRUPTION_BATCH
SELECT 
  quote_ident(column_name) as nombre_para_sql,
  column_name as nombre_original,
  data_type,
  ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'interruption_batch'
ORDER BY ordinal_position;
