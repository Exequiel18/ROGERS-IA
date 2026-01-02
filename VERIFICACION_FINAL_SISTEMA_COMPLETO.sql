-- ============================================
-- VERIFICACIÓN FINAL: SISTEMA COMPLETO
-- Ejecutar en Supabase SQL Editor después de migraciones 001 y 007
-- ============================================

-- ============================================
-- 1. VERIFICAR TABLA afip_compliance
-- ============================================
SELECT 
  '✅ Tabla afip_compliance existe' as estado,
  COUNT(*) as total_registros
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'afip_compliance';

-- ============================================
-- 2. VERIFICAR TABLA referral_badges
-- ============================================
SELECT 
  '✅ Tabla referral_badges existe' as estado,
  COUNT(*) as total_badges
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'referral_badges';

-- ============================================
-- 3. VERIFICAR CONSTRAINT tipo_badge
-- ============================================
SELECT 
  constraint_name,
  check_clause
FROM information_schema.table_constraints tc
JOIN information_schema.check_constraints cc 
  ON tc.constraint_name = cc.constraint_name
WHERE tc.table_schema = 'public' 
  AND tc.table_name = 'referral_badges'
  AND tc.constraint_type = 'CHECK'
  AND tc.constraint_name LIKE '%tipo_badge%';

-- ============================================
-- 4. VERIFICAR FUNCIONES SQL
-- ============================================
SELECT 
  routine_name as funcion,
  routine_type as tipo,
  CASE 
    WHEN routine_name = 'calcular_score_cumplimiento_fiscal' THEN '✅ Calcula score 0-100'
    WHEN routine_name = 'verificar_badge_maestro_fiscal' THEN '✅ Otorga badge si score = 100'
    WHEN routine_name = 'trigger_badge_maestro_fiscal' THEN '✅ Función del trigger'
    ELSE '✅ Función creada'
  END as descripcion
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN (
    'calcular_score_cumplimiento_fiscal',
    'verificar_badge_maestro_fiscal',
    'trigger_badge_maestro_fiscal'
  )
ORDER BY routine_name;

-- ============================================
-- 5. VERIFICAR TRIGGER ACTIVO
-- ============================================
SELECT 
  trigger_name as trigger,
  event_manipulation as evento,
  event_object_table as tabla,
  action_timing as momento,
  CASE 
    WHEN trigger_name = 'trg_badge_maestro_fiscal' THEN '✅ Trigger activo y listo'
    ELSE '⚠️ Trigger no encontrado'
  END as estado
FROM information_schema.triggers
WHERE trigger_schema = 'public'
  AND trigger_name = 'trg_badge_maestro_fiscal';

-- ============================================
-- 6. VERIFICAR ESTRUCTURA afip_compliance
-- ============================================
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'afip_compliance'
ORDER BY ordinal_position;

-- ============================================
-- 7. VERIFICAR ESTRUCTURA referral_badges
-- ============================================
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'referral_badges'
  AND column_name IN ('tipo_badge', 'codigo_referido', 'badge_url', 'metadata')
ORDER BY ordinal_position;

-- ============================================
-- 8. RESUMEN DE ESTADO
-- ============================================
SELECT 
  '🎯 SISTEMA COMPLETO' as estado,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'afip_compliance')
      AND EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'referral_badges')
      AND EXISTS (SELECT 1 FROM information_schema.routines WHERE routine_schema = 'public' AND routine_name = 'verificar_badge_maestro_fiscal')
      AND EXISTS (SELECT 1 FROM information_schema.triggers WHERE trigger_schema = 'public' AND trigger_name = 'trg_badge_maestro_fiscal')
    THEN '✅ TODO ACTIVO - Sistema listo para usar'
    ELSE '⚠️ Faltan componentes'
  END as resultado;






