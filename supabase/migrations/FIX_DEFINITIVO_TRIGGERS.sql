-- ============================================================
-- SOLUCIÓN DEFINITIVA: ALINEACIÓN DE SCHEMA Y TRIGGERS
-- Ejecutar este bloque completo en el SQL Editor de Supabase
-- ============================================================

BEGIN;

-- 1. LIMPIEZA TOTAL DE TRIGGERS EN focus_sprints
DROP TRIGGER IF EXISTS trg_badge_cerebro_hierro ON focus_sprints;
DROP TRIGGER IF EXISTS trg_actualizar_capacidad_cerebral ON focus_sprints;
DROP TRIGGER IF EXISTS trg_badge_cerebro_hierro_v2 ON focus_sprints;
DROP TRIGGER IF EXISTS trg_update_capacidad_cerebral ON focus_sprints;

-- 2. LIMPIEZA TOTAL DE FUNCIONES RELACIONADAS
DROP FUNCTION IF EXISTS trigger_badge_cerebro_hierro();
DROP FUNCTION IF EXISTS trigger_actualizar_capacidad_cerebral();
DROP FUNCTION IF EXISTS calcular_capacidad_cerebral(p_user_id UUID, p_fecha DATE);

-- 3. RECREAR FUNCIÓN: calcular_capacidad_cerebral (Schema Real)
CREATE OR REPLACE FUNCTION calcular_capacidad_cerebral(
  p_user_id UUID,
  p_fecha DATE DEFAULT CURRENT_DATE
)
RETURNS brain_capacity_metrics AS $$
DECLARE
  v_sprints_completados INTEGER;
  v_horas_enfoque DECIMAL(5,2);
  v_interrupciones INTEGER;
  v_capacidad_recuperada DECIMAL(5,2);
  v_tiempo_recuperado DECIMAL(5,2);
  v_metric brain_capacity_metrics;
BEGIN
  -- Usar started_at y completed
  SELECT COUNT(*) INTO v_sprints_completados
  FROM focus_sprints
  WHERE user_id = p_user_id
    AND DATE(started_at) = p_fecha
    AND completed = true;
  
  v_horas_enfoque := (v_sprints_completados * 50.0) / 60.0;
  v_interrupciones := v_sprints_completados;
  v_capacidad_recuperada := LEAST(26.0 * (v_sprints_completados::DECIMAL / 5.0), 26.0);
  v_tiempo_recuperado := v_sprints_completados * 1.0;
  
  INSERT INTO brain_capacity_metrics (
    user_id,
    fecha,
    sprints_completados,
    horas_enfoque,
    interrupciones_totales,
    productividad_incremento,
    horas_recuperadas,
    capacidad_cerebral_recuperada,
    tiempo_recuperado_horas,
    updated_at
  ) VALUES (
    p_user_id,
    p_fecha,
    v_sprints_completados,
    v_horas_enfoque,
    v_interrupciones,
    v_capacidad_recuperada,
    v_tiempo_recuperado,
    v_capacidad_recuperada,
    v_tiempo_recuperado,
    NOW()
  )
  ON CONFLICT (user_id, fecha) 
  DO UPDATE SET
    sprints_completados = EXCLUDED.sprints_completados,
    horas_enfoque = EXCLUDED.horas_enfoque,
    interrupciones_totales = EXCLUDED.interrupciones_totales,
    productividad_incremento = EXCLUDED.productividad_incremento,
    horas_recuperadas = EXCLUDED.horas_recuperadas,
    capacidad_cerebral_recuperada = EXCLUDED.capacidad_cerebral_recuperada,
    tiempo_recuperado_horas = EXCLUDED.tiempo_recuperado_horas,
    updated_at = NOW()
  RETURNING * INTO v_metric;
  
  RETURN v_metric;
END;
$$ LANGUAGE plpgsql;

-- 4. RECREAR FUNCIÓN: trigger_badge_cerebro_hierro (Schema Real)
CREATE OR REPLACE FUNCTION trigger_badge_cerebro_hierro()
RETURNS TRIGGER AS $$
DECLARE
  v_sprint_count INTEGER;
  v_badge_exists BOOLEAN;
  v_user_id UUID;
  v_badge_id TEXT;
  v_codigo_referido TEXT;
BEGIN
  -- Usar NEW.completed
  IF (TG_OP = 'INSERT' AND NEW.completed = true) OR 
     (TG_OP = 'UPDATE' AND NEW.completed = true AND (OLD.completed IS NULL OR OLD.completed = false)) THEN
    
    v_user_id := NEW.user_id;
    
    SELECT COUNT(*) INTO v_sprint_count FROM focus_sprints WHERE user_id = v_user_id AND completed = true;
    
    SELECT EXISTS(
      SELECT 1 FROM referral_badges 
      WHERE user_id = v_user_id AND tipo_badge = 'cerebro_hierro'
      AND (metadata->>'sprints_completados')::INTEGER = v_sprint_count
    ) INTO v_badge_exists;
    
    IF v_sprint_count > 0 AND v_sprint_count % 5 = 0 AND NOT v_badge_exists THEN
      v_codigo_referido := 'CH-' || UPPER(SUBSTRING(REPLACE(v_user_id::TEXT, '-', '') FROM 1 FOR 8)) || '-' || v_sprint_count;
      v_badge_id := 'cerebro_hierro_' || v_sprint_count || '_' || REPLACE(v_user_id::TEXT, '-', '');
      
      INSERT INTO referral_badges (user_id, badge_id, codigo_referido, tipo_badge, badge_url, metadata)
      VALUES (v_user_id, v_badge_id, v_codigo_referido, 'cerebro_hierro', 'https://rogers-ia.vercel.app', 
              jsonb_build_object('sprints_completados', v_sprint_count, 'fecha_obtencion', NOW()));
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 5. RECREAR FUNCIÓN: trigger_actualizar_capacidad_cerebral (Schema Real)
CREATE OR REPLACE FUNCTION trigger_actualizar_capacidad_cerebral()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'INSERT' AND NEW.completed = true) OR 
     (TG_OP = 'UPDATE' AND NEW.completed = true AND (OLD.completed IS NULL OR OLD.completed = false)) THEN
    PERFORM calcular_capacidad_cerebral(NEW.user_id, DATE(NEW.started_at));
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 6. REINSTALAR TRIGGERS
CREATE TRIGGER trg_badge_cerebro_hierro 
AFTER INSERT OR UPDATE ON focus_sprints 
FOR EACH ROW EXECUTE FUNCTION trigger_badge_cerebro_hierro();

CREATE TRIGGER trg_actualizar_capacidad_cerebral 
AFTER INSERT OR UPDATE ON focus_sprints 
FOR EACH ROW EXECUTE FUNCTION trigger_actualizar_capacidad_cerebral();

COMMIT;

-- VERIFICACIÓN FINAL: Debería listar las columnas reales
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'focus_sprints';
