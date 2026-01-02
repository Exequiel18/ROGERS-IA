-- ============================================
-- TEST DIRECTO DE FUNCIONES
-- Ejecutar en Supabase SQL Editor para ver errores exactos
-- ============================================

-- Test función 1: calcular_capacidad_cerebral
-- Usar un UUID de prueba (reemplazar con un UUID real de tu base de datos)
SELECT calcular_capacidad_cerebral(
  '00000000-0000-0000-0000-000000000000'::UUID,
  CURRENT_DATE
);

-- Si falla, el error mostrará exactamente qué columna no encuentra








