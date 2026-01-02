-- ============================================
-- OBTENER NOMBRES EXACTOS DE COLUMNAS
-- Ejecutar este query primero
-- ============================================

SELECT quote_ident(column_name) as nombre_sql, column_name as nombre_original, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'focus_sprints'
  AND (column_name ILIKE '%usuario%' OR column_name ILIKE '%inicio%' OR column_name ILIKE '%interrupcion%' OR column_name ILIKE '%terminado%')
ORDER BY ordinal_position;

SELECT quote_ident(column_name) as nombre_sql, column_name as nombre_original, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'interruption_batch'
  AND (column_name ILIKE '%usuario%' OR column_name ILIKE '%fuente%' OR column_name ILIKE '%ocurri%' OR column_name ILIKE '%lote%')
ORDER BY ordinal_position;
