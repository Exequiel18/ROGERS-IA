-- ============================================
-- MIGRACIÓN 007: BADGE "MAESTRO FISCAL"
-- Otorga badge automáticamente cuando score de cumplimiento fiscal es 100%
-- ============================================

-- ============================================
-- ACTUALIZAR: tipo_badge para incluir 'maestro_fiscal'
-- ============================================
-- Verificar si la tabla y columna existen antes de modificar
DO $$
BEGIN
  -- Verificar si la tabla referral_badges existe
  IF EXISTS (
    SELECT 1 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
      AND table_name = 'referral_badges'
  ) THEN
    -- Verificar si la columna tipo_badge existe
    IF EXISTS (
      SELECT 1 
      FROM information_schema.columns 
      WHERE table_schema = 'public' 
        AND table_name = 'referral_badges'
        AND column_name = 'tipo_badge'
    ) THEN
      -- Eliminar constraint existente si existe
      ALTER TABLE public.referral_badges 
      DROP CONSTRAINT IF EXISTS referral_badges_tipo_badge_check;

      -- Agregar nuevo constraint con 'maestro_fiscal'
      ALTER TABLE public.referral_badges
      ADD CONSTRAINT referral_badges_tipo_badge_check 
      CHECK (tipo_badge IN ('primera_victoria', 'cerebro_hierro', 'referido_activo', 'maestro_fiscal'));
    ELSE
      -- Si la columna no existe, crearla
      ALTER TABLE public.referral_badges
      ADD COLUMN IF NOT EXISTS tipo_badge TEXT NOT NULL DEFAULT 'primera_victoria';
      
      -- Agregar constraint
      ALTER TABLE public.referral_badges
      ADD CONSTRAINT referral_badges_tipo_badge_check 
      CHECK (tipo_badge IN ('primera_victoria', 'cerebro_hierro', 'referido_activo', 'maestro_fiscal'));
      
      RAISE NOTICE 'Columna tipo_badge agregada a referral_badges';
    END IF;
  ELSE
    RAISE NOTICE 'Tabla referral_badges no existe aún. Ejecutá primero la migración 005_expansion_autonoma.sql';
  END IF;
END $$;

-- ============================================
-- FUNCIÓN: Calcular score de cumplimiento fiscal
-- ============================================
CREATE OR REPLACE FUNCTION calcular_score_cumplimiento_fiscal(p_user_id UUID)
RETURNS INTEGER AS $$
DECLARE
  v_total_validaciones INTEGER;
  v_validaciones_completas INTEGER;
  v_score INTEGER;
BEGIN
  -- Contar total de validaciones
  SELECT COUNT(*) INTO v_total_validaciones
  FROM public.afip_compliance
  WHERE user_id = p_user_id;
  
  -- Contar validaciones completas (estado = 'validado')
  SELECT COUNT(*) INTO v_validaciones_completas
  FROM public.afip_compliance
  WHERE user_id = p_user_id
    AND estado = 'validado';
  
  -- Calcular score (porcentaje)
  IF v_total_validaciones > 0 THEN
    v_score := ROUND((v_validaciones_completas::DECIMAL / v_total_validaciones::DECIMAL) * 100);
  ELSE
    v_score := 0;
  END IF;
  
  RETURN v_score;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- FUNCIÓN: Verificar y otorgar badge "Maestro Fiscal"
-- ============================================
CREATE OR REPLACE FUNCTION verificar_badge_maestro_fiscal(p_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_score INTEGER;
  v_badge_exists BOOLEAN;
  v_badge_id TEXT;
  v_codigo_referido TEXT;
  v_badge_url TEXT;
  v_user_email TEXT;
  v_empresa_nombre TEXT;
BEGIN
  -- Calcular score de cumplimiento
  v_score := calcular_score_cumplimiento_fiscal(p_user_id);
  
  -- Solo otorgar badge si el score es 100
  IF v_score < 100 THEN
    RETURN false;
  END IF;
  
  -- Verificar si el badge ya existe
  SELECT EXISTS(
    SELECT 1 
    FROM public.referral_badges 
    WHERE user_id = p_user_id 
      AND tipo_badge = 'maestro_fiscal'
  ) INTO v_badge_exists;
  
  -- Si ya existe, no hacer nada
  IF v_badge_exists THEN
    RETURN true;
  END IF;
  
  -- Obtener datos del usuario
  SELECT email, empresa_nombre INTO v_user_email, v_empresa_nombre
  FROM public.users
  WHERE id = p_user_id
  LIMIT 1;
  
  -- Generar código de referencia único
  v_codigo_referido := 'MF-' || UPPER(SUBSTRING(REPLACE(p_user_id::TEXT, '-', '') FROM 1 FOR 8)) || '-' || TO_CHAR(NOW(), 'YYYYMMDDHH24MISS');
  v_badge_id := 'maestro_fiscal_' || REPLACE(p_user_id::TEXT, '-', '') || '_' || TO_CHAR(NOW(), 'YYYYMMDDHH24MISS');
  
  -- Construir URL del badge
  v_badge_url := COALESCE(
    current_setting('app.base_url', true), 
    'https://rogers-ia.vercel.app'
  ) || '/badge/' || v_codigo_referido;
  
  -- Insertar badge
  INSERT INTO public.referral_badges (
    user_id,
    badge_id,
    codigo_referido,
    tipo_badge,
    badge_url,
    metadata
  ) VALUES (
    p_user_id,
    v_badge_id,
    v_codigo_referido,
    'maestro_fiscal',
    v_badge_url,
    jsonb_build_object(
      'score_cumplimiento', v_score,
      'fecha_obtencion', NOW(),
      'empresa_nombre', COALESCE(v_empresa_nombre, 'Usuario FOCO+'),
      'user_email', v_user_email,
      'validaciones_completas', (
        SELECT COUNT(*) 
        FROM public.afip_compliance 
        WHERE user_id = p_user_id AND estado = 'validado'
      ),
      'total_validaciones', (
        SELECT COUNT(*) 
        FROM public.afip_compliance 
        WHERE user_id = p_user_id
      )
    )
  )
  ON CONFLICT (codigo_referido) DO NOTHING;
  
  -- Log para debugging
  RAISE NOTICE 'Badge "Maestro Fiscal" otorgado a usuario % con score de cumplimiento %', 
    p_user_id, v_score;
  
  RETURN true;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGER: Otorgar badge cuando se actualiza cumplimiento fiscal
-- ============================================
CREATE OR REPLACE FUNCTION trigger_badge_maestro_fiscal()
RETURNS TRIGGER AS $$
DECLARE
  v_score INTEGER;
BEGIN
  -- Solo procesar si el estado cambió a 'validado'
  IF NEW.estado = 'validado' AND (OLD.estado IS NULL OR OLD.estado != 'validado') THEN
    -- Verificar y otorgar badge si corresponde
    PERFORM verificar_badge_maestro_fiscal(NEW.user_id);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Solo crear trigger si la tabla afip_compliance existe
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
      AND table_name = 'afip_compliance'
  ) THEN
    -- Eliminar trigger si ya existe
    DROP TRIGGER IF EXISTS trg_badge_maestro_fiscal ON public.afip_compliance;
    
    -- Crear trigger
    CREATE TRIGGER trg_badge_maestro_fiscal
    AFTER INSERT OR UPDATE ON public.afip_compliance
    FOR EACH ROW
    WHEN (NEW.estado = 'validado')
    EXECUTE FUNCTION trigger_badge_maestro_fiscal();
  ELSE
    RAISE NOTICE 'Tabla afip_compliance no existe aún. Ejecutá primero la migración 001_initial_schema.sql';
  END IF;
END $$;

-- ============================================
-- COMENTARIOS Y DOCUMENTACIÓN
-- ============================================
COMMENT ON FUNCTION calcular_score_cumplimiento_fiscal IS 'Calcula el score de cumplimiento fiscal (0-100) basado en validaciones completadas';
COMMENT ON FUNCTION verificar_badge_maestro_fiscal IS 'Verifica si el usuario tiene score 100% y otorga badge "Maestro Fiscal" si corresponde';
COMMENT ON FUNCTION trigger_badge_maestro_fiscal IS 'Trigger que otorga badge "Maestro Fiscal" cuando una validación fiscal se completa';

