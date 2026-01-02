-- ============================================
-- OBTENER NOMBRES EXACTOS DE COLUMNAS
-- Ejecutar en Supabase SQL Editor
-- ============================================

-- TODAS las columnas de focus_sprints
SELECT 
  quote_ident(column_name) as nombre_para_sql,
  column_name as nombre_original,
  data_type,
  ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'focus_sprints'
ORDER BY ordinal_position;








