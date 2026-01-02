-- ============================================
-- OBTENER NOMBRES EXACTOS DE COLUMNAS
-- Ejecutar este query en Supabase SQL Editor
-- ============================================

-- Para focus_sprints
SELECT quote_ident(column_name) as nombre_sql, column_name as nombre_original, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'focus_sprints'
ORDER BY ordinal_position;

-- Para interruption_batch
SELECT quote_ident(column_name) as nombre_sql, column_name as nombre_original, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'interruption_batch'
ORDER BY ordinal_position;
