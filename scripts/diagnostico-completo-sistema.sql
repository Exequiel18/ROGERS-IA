-- ============================================
-- DIAGNÓSTICO COMPLETO DEL SISTEMA
-- Ejecutar en el editor SQL de Supabase
-- ============================================

-- 1. Verificar si la tabla afip_compliance existe
SELECT 
  table_name,
  table_schema
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name LIKE '%compliance%' OR table_name LIKE '%afip%'
ORDER BY table_name;

-- 2. Verificar si la tabla referral_badges existe
SELECT 
  table_name,
  table_schema
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'referral_badges';

-- 3. Listar TODAS las tablas en el schema public
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

-- 4. Verificar estructura de afip_compliance (si existe)
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'afip_compliance'
ORDER BY ordinal_position;

-- 5. Verificar estructura de referral_badges (si existe)
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'referral_badges'
ORDER BY ordinal_position;

-- 6. Verificar funciones relacionadas con badges
SELECT 
  routine_name,
  routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND (routine_name LIKE '%badge%' OR routine_name LIKE '%fiscal%' OR routine_name LIKE '%compliance%')
ORDER BY routine_name;

-- 7. Verificar triggers relacionados
SELECT 
  trigger_name,
  event_object_table,
  action_timing,
  event_manipulation
FROM information_schema.triggers
WHERE trigger_schema = 'public'
  AND (trigger_name LIKE '%badge%' OR trigger_name LIKE '%fiscal%' OR trigger_name LIKE '%compliance%')
ORDER BY trigger_name;






