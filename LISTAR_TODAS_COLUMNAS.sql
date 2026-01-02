-- ============================================
-- LISTAR TODAS LAS COLUMNAS EN UNA SOLA LÍNEA
-- Ejecutar en Supabase SQL Editor
-- ============================================

-- Para focus_sprints (debe mostrar 11 columnas)
SELECT string_agg(column_name, ', ' ORDER BY ordinal_position) as todas_las_columnas
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'focus_sprints';

-- Para interruption_batch (debe mostrar 8 columnas)  
SELECT string_agg(column_name, ', ' ORDER BY ordinal_position) as todas_las_columnas
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'interruption_batch';








