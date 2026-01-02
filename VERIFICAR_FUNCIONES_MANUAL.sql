-- ============================================
-- SCRIPT DE VERIFICACIÓN MANUAL DE FUNCIONES
-- Ejecutar en Supabase SQL Editor
-- ============================================

-- Verificar si las funciones existen
SELECT 
  routine_name,
  routine_type,
  routine_schema
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN (
    'calcular_capacidad_cerebral',
    'obtener_interrupciones_batchadas'
  )
ORDER BY routine_name;

-- Si el query anterior NO retorna filas, las funciones no existen
-- Si retorna 2 filas, las funciones están creadas correctamente

-- ============================================
-- VERIFICACIÓN ADICIONAL: Ver estructura de las funciones
-- ============================================
SELECT 
  p.proname AS function_name,
  pg_get_function_arguments(p.oid) AS arguments,
  pg_get_function_result(p.oid) AS return_type
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
  AND p.proname IN (
    'calcular_capacidad_cerebral',
    'obtener_interrupciones_batchadas'
  );








