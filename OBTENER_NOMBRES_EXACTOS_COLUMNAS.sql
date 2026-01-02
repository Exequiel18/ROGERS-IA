-- ============================================
-- OBTENER NOMBRES EXACTOS DE COLUMNAS
-- Ejecutar en Supabase SQL Editor y pegarme los resultados
-- ============================================

-- Para focus_sprints
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'focus_sprints'
ORDER BY ordinal_position;

-- Para interruption_batch
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'interruption_batch'
ORDER BY ordinal_position;








