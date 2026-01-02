-- ============================================
-- FUNCIONES CON NOMBRES ADAPTATIVOS
-- Ejecutar en Supabase SQL Editor
-- ============================================

DROP FUNCTION IF EXISTS calcular_capacidad_cerebral(UUID, DATE);
DROP FUNCTION IF EXISTS obtener_interrupciones_batchadas(UUID, UUID);

-- Primero, crear funciones que detecten automáticamente los nombres
-- Ejecutar esto para ver qué nombres tienen realmente las columnas:
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'focus_sprints'
ORDER BY ordinal_position;

SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'interruption_batch'
ORDER BY ordinal_position;

-- Luego adaptar las funciones según los nombres encontrados
-- Si las columnas están en inglés (user_id, inicio_at, etc), usar EJECUTAR_SOLO_FUNCIONES_DE_MIGRACION_005.sql
-- Si están en español, necesitamos adaptarlas

