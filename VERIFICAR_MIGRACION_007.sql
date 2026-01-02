-- ============================================
-- VERIFICACIÓN POST-MIGRACIÓN 007
-- Ejecutar en Supabase SQL Editor para confirmar que todo está activo
-- ============================================

-- 1. Verificar constraint de tipo_badge
SELECT 
  constraint_name,
  constraint_type,
  check_clause
FROM information_schema.table_constraints tc
JOIN information_schema.check_constraints cc 
  ON tc.constraint_name = cc.constraint_name
WHERE tc.table_schema = 'public' 
  AND tc.table_name = 'referral_badges'
  AND tc.constraint_type = 'CHECK'
  AND tc.constraint_name LIKE '%tipo_badge%';

-- 2. Verificar funciones creadas
SELECT 
  routine_name,
  routine_type,
  routine_definition
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN (
    'calcular_score_cumplimiento_fiscal',
    'verificar_badge_maestro_fiscal',
    'trigger_badge_maestro_fiscal'
  )
ORDER BY routine_name;

-- 3. Verificar trigger activo
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_timing,
  action_statement
FROM information_schema.triggers
WHERE trigger_schema = 'public'
  AND trigger_name = 'trg_badge_maestro_fiscal';

-- 4. Verificar que 'maestro_fiscal' está en el constraint
SELECT 
  '✅ Constraint incluye maestro_fiscal' as verificacion
WHERE EXISTS (
  SELECT 1
  FROM information_schema.check_constraints
  WHERE constraint_name LIKE '%tipo_badge%'
    AND check_clause LIKE '%maestro_fiscal%'
);

-- 5. Probar función de cálculo (reemplazar USER_ID con un UUID real de tu base de datos)
-- SELECT calcular_score_cumplimiento_fiscal('USER_ID_AQUI'::UUID);

-- 6. Verificar estructura de tabla referral_badges
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'referral_badges'
  AND column_name = 'tipo_badge';

-- 7. Verificar que la tabla afip_compliance existe (prerequisito)
SELECT 
  '✅ Tabla afip_compliance existe' as verificacion
WHERE EXISTS (
  SELECT 1
  FROM information_schema.tables
  WHERE table_schema = 'public'
    AND table_name = 'afip_compliance'
);






