-- ============================================
-- TRIGGER MEJORADO: Badge "Cerebro de Hierro"
-- Genera badge automáticamente cuando el usuario completa 5 Focus Sprints
-- Modelo Hook: Investment Loop - Aumenta costo de salida
-- ============================================

-- Eliminar trigger anterior si existe
DROP TRIGGER IF EXISTS trg_badge_cerebro_hierro ON focus_sprints;
DROP FUNCTION IF EXISTS trigger_badge_cerebro_hierro();

-- ============================================
-- FUNCIÓN: Trigger para generar badge "Cerebro de Hierro"
-- ============================================
CREATE OR REPLACE FUNCTION trigger_badge_cerebro_hierro()
RETURNS TRIGGER AS $$
DECLARE
  v_sprint_count INTEGER;
  v_badge_exists BOOLEAN;
  v_user_id UUID;
  v_badge_id TEXT;
  v_codigo_referido TEXT;
  v_badge_url TEXT;
  v_user_email TEXT;
  v_empresa_nombre TEXT;
BEGIN
  -- Solo procesar si el sprint se completó exitosamente
  IF NEW.estado = 'completado' AND (OLD.estado IS NULL OR OLD.estado != 'completado') THEN
    v_user_id := NEW.user_id;
    
    -- Contar sprints completados del usuario
    SELECT COUNT(*) INTO v_sprint_count
    FROM focus_sprints
    WHERE user_id = v_user_id
      AND estado = 'completado';
    
    -- Verificar si ya tiene badge para este milestone (cada 5 sprints)
    SELECT EXISTS(
      SELECT 1 
      FROM referral_badges 
      WHERE user_id = v_user_id 
        AND tipo_badge = 'cerebro_hierro'
        AND (metadata->>'sprints_completados')::INTEGER = v_sprint_count
    ) INTO v_badge_exists;
    
    -- Generar badge si llegó a múltiplo de 5 y no existe
    IF v_sprint_count > 0 AND v_sprint_count % 5 = 0 AND NOT v_badge_exists THEN
      -- Obtener datos del usuario para el badge
      SELECT email, empresa_nombre INTO v_user_email, v_empresa_nombre
      FROM users
      WHERE id = v_user_id
      LIMIT 1;
      
      -- Generar código de referencia único
      v_codigo_referido := 'CH-' || UPPER(SUBSTRING(REPLACE(v_user_id::TEXT, '-', '') FROM 1 FOR 8)) || '-' || v_sprint_count;
      v_badge_id := 'cerebro_hierro_' || v_sprint_count || '_' || REPLACE(v_user_id::TEXT, '-', '');
      
      -- Construir URL del badge
      v_badge_url := COALESCE(
        current_setting('app.base_url', true),
        'https://rogers-ia.vercel.app'
      ) || '/badge/' || v_codigo_referido;
      
      -- Insertar badge
      INSERT INTO referral_badges (
        user_id,
        badge_id,
        codigo_referido,
        tipo_badge,
        badge_url,
        metadata
      ) VALUES (
        v_user_id,
        v_badge_id,
        v_codigo_referido,
        'cerebro_hierro',
        v_badge_url,
        jsonb_build_object(
          'sprint_number', NEW.sprint_number,
          'sprints_completados', v_sprint_count,
          'fecha_obtencion', NOW(),
          'milestone', v_sprint_count / 5,
          'empresa_nombre', COALESCE(v_empresa_nombre, 'Usuario FOCO+'),
          'user_email', v_user_email
        )
      )
      ON CONFLICT (codigo_referido) DO NOTHING;
      
      -- Log para debugging
      RAISE NOTICE 'Badge "Cerebro de Hierro" generado para usuario % con % sprints completados', v_user_id, v_sprint_count;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Crear trigger
CREATE TRIGGER trg_badge_cerebro_hierro
AFTER INSERT OR UPDATE ON focus_sprints
FOR EACH ROW
EXECUTE FUNCTION trigger_badge_cerebro_hierro();

-- Comentarios
COMMENT ON FUNCTION trigger_badge_cerebro_hierro IS 'Genera badge "Cerebro de Hierro" automáticamente cuando el usuario completa múltiplos de 5 Focus Sprints (5, 10, 15, etc.)';

-- ============================================
-- VERIFICACIÓN
-- ============================================
-- Verificar que el trigger se creó correctamente
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table
FROM information_schema.triggers
WHERE trigger_name = 'trg_badge_cerebro_hierro'
  AND event_object_table = 'focus_sprints';








