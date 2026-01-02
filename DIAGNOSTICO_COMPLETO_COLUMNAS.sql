-- ============================================
-- DIAGNÓSTICO COMPLETO - TODAS LAS COLUMNAS
-- Ejecutar este query en Supabase SQL Editor
-- ============================================

-- Obtener TODAS las columnas de focus_sprints en formato legible
SELECT 
  'focus_sprints' as tabla,
  column_name as nombre_columna,
  data_type as tipo_dato,
  ordinal_position as posicion
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'focus_sprints'
ORDER BY ordinal_position;

-- Obtener TODAS las columnas de interruption_batch en formato legible
SELECT 
  'interruption_batch' as tabla,
  column_name as nombre_columna,
  data_type as tipo_dato,
  ordinal_position as posicion
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'interruption_batch'
ORDER BY ordinal_position;

-- También verificar nombres reales de las tablas
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND (table_name LIKE '%sprint%' OR table_name LIKE '%interrupt%')
ORDER BY table_name;








