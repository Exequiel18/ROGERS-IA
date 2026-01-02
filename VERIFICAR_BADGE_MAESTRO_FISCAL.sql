-- ============================================
-- SCRIPT DE VERIFICACIÓN: BADGE "MAESTRO FISCAL"
-- Ejecutar en el editor SQL de Supabase
-- ============================================

-- ============================================
-- CONSULTA RÁPIDA: ¿Hay badges "Maestro Fiscal"?
-- ============================================
SELECT 
  id,
  user_id,
  badge_id,
  codigo_referido,
  tipo_badge,
  badge_url,
  metadata->>'score_cumplimiento' as score_cumplimiento,
  metadata->>'fecha_obtencion' as fecha_obtencion,
  metadata->>'empresa_nombre' as empresa_nombre,
  created_at
FROM referral_badges 
WHERE tipo_badge = 'maestro_fiscal'
ORDER BY created_at DESC;

-- Si esta consulta está vacía, significa que aún no hay usuarios con 100% de cumplimiento
-- o el trigger no se ha disparado correctamente

-- 2. Verificar estructura de la tabla referral_badges
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'referral_badges'
ORDER BY ordinal_position;

-- 3. Verificar constraint de tipo_badge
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

-- 4. Verificar funciones relacionadas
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
  );

-- 5. Verificar trigger
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_statement,
  action_timing
FROM information_schema.triggers
WHERE trigger_schema = 'public'
  AND trigger_name = 'trg_badge_maestro_fiscal';

-- 6. Verificar cumplimiento fiscal de usuarios (para probar)
SELECT 
  user_id,
  COUNT(*) as total_validaciones,
  COUNT(*) FILTER (WHERE estado = 'validado') as validaciones_completas,
  ROUND(
    (COUNT(*) FILTER (WHERE estado = 'validado')::DECIMAL / 
     NULLIF(COUNT(*), 0)::DECIMAL) * 100
  ) as score_cumplimiento
FROM afip_compliance
GROUP BY user_id
ORDER BY score_cumplimiento DESC;

-- 7. Probar función de cálculo de score (reemplazar USER_ID con un UUID real)
-- SELECT calcular_score_cumplimiento_fiscal('USER_ID_AQUI'::UUID);

-- 8. Probar función de verificación de badge (reemplazar USER_ID con un UUID real)
-- SELECT verificar_badge_maestro_fiscal('USER_ID_AQUI'::UUID);

-- 9. Ver todos los badges del sistema
SELECT 
  tipo_badge,
  COUNT(*) as cantidad,
  MIN(created_at) as primer_badge,
  MAX(created_at) as ultimo_badge
FROM referral_badges
GROUP BY tipo_badge
ORDER BY cantidad DESC;

