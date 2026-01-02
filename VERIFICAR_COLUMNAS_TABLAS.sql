-- ============================================
-- SCRIPT PARA VERIFICAR NOMBRES REALES DE COLUMNAS
-- Ejecutar en Supabase SQL Editor para diagnosticar
-- ============================================

-- Verificar columnas de focus_sprints
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'focus_sprints'
ORDER BY ordinal_position;

-- Verificar columnas de interruption_batch
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'interruption_batch'
ORDER BY ordinal_position;








