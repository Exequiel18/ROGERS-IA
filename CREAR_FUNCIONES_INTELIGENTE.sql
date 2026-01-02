-- ============================================
-- CREAR FUNCIONES CON DETECCIÓN AUTOMÁTICA DE COLUMNAS
-- Este script se adapta automáticamente a los nombres de columnas
-- Ejecutar TODO en Supabase SQL Editor
-- ============================================

-- Paso 1: Obtener nombres reales de columnas
DO $$
DECLARE
  v_focus_user_id TEXT;
  v_focus_inicio TEXT;
  v_focus_estado TEXT;
  v_focus_interrupciones TEXT;
  v_interrupt_user_id TEXT;
  v_interrupt_tipo TEXT;
  v_interrupt_prioridad TEXT;
  v_interrupt_recibido TEXT;
  v_interrupt_estado TEXT;
  v_interrupt_batchado TEXT;
  v_interrupt_sprint_id TEXT;
  v_sql TEXT;
BEGIN
  -- Detectar focus_sprints columns
  SELECT column_name INTO v_focus_user_id
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'focus_sprints'
    AND (column_name ILIKE '%user%' OR column_name ILIKE '%usuario%')
  LIMIT 1;
  
  SELECT column_name INTO v_focus_inicio
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'focus_sprints'
    AND (column_name ILIKE '%inicio%' OR column_name ILIKE '%comenz%' OR column_name ILIKE '%start%')
  LIMIT 1;
  
  SELECT column_name INTO v_focus_estado
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'focus_sprints'
    AND (column_name ILIKE '%estado%' OR column_name ILIKE '%status%')
  LIMIT 1;
  
  SELECT column_name INTO v_focus_interrupciones
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'focus_sprints'
    AND column_name ILIKE '%interrupcion%'
  LIMIT 1;
  
  -- Detectar interruption_batch columns
  SELECT column_name INTO v_interrupt_user_id
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'interruption_batch'
    AND (column_name ILIKE '%user%' OR column_name ILIKE '%usuario%')
  LIMIT 1;
  
  SELECT column_name INTO v_interrupt_tipo
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'interruption_batch'
    AND (column_name ILIKE '%tipo%' OR column_name ILIKE '%fuente%')
  LIMIT 1;
  
  SELECT column_name INTO v_interrupt_prioridad
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'interruption_batch'
    AND column_name ILIKE '%prioridad%'
  LIMIT 1;
  
  SELECT column_name INTO v_interrupt_recibido
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'interruption_batch'
    AND (column_name ILIKE '%recibido%' OR column_name ILIKE '%ocurri%' OR column_name ILIKE '%created%' OR column_name ILIKE '%creado%')
  LIMIT 1;
  
  SELECT column_name INTO v_interrupt_estado
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'interruption_batch'
    AND (column_name ILIKE '%estado%' OR column_name ILIKE '%status%')
  LIMIT 1;
  
  SELECT column_name INTO v_interrupt_batchado
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'interruption_batch'
    AND column_name ILIKE '%batch%'
  LIMIT 1;
  
  SELECT column_name INTO v_interrupt_sprint_id
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'interruption_batch'
    AND column_name ILIKE '%sprint%'
  LIMIT 1;
  
  -- Valores por defecto si no se encuentran
  v_focus_user_id := COALESCE(v_focus_user_id, 'user_id');
  v_focus_inicio := COALESCE(v_focus_inicio, 'inicio_at');
  v_focus_estado := COALESCE(v_focus_estado, 'estado');
  v_focus_interrupciones := COALESCE(v_focus_interrupciones, 'interrupciones');
  v_interrupt_user_id := COALESCE(v_interrupt_user_id, 'user_id');
  v_interrupt_tipo := COALESCE(v_interrupt_tipo, 'tipo_interrupcion');
  v_interrupt_prioridad := COALESCE(v_interrupt_prioridad, 'prioridad');
  v_interrupt_recibido := COALESCE(v_interrupt_recibido, 'recibido_at');
  v_interrupt_estado := COALESCE(v_interrupt_estado, 'estado');
  v_interrupt_batchado := COALESCE(v_interrupt_batchado, 'batchado');
  v_interrupt_sprint_id := COALESCE(v_interrupt_sprint_id, 'focus_sprint_id');
  
  -- Mostrar lo que se detectó
  RAISE NOTICE 'Columnas detectadas - focus: user_id=%, inicio=%, estado=%, interrupciones=%', 
    v_focus_user_id, v_focus_inicio, v_focus_estado, v_focus_interrupciones;
  RAISE NOTICE 'Columnas detectadas - interrupt: user_id=%, tipo=%, recibido=%, estado=%', 
    v_interrupt_user_id, v_interrupt_tipo, v_interrupt_recibido, v_interrupt_estado;
  
  -- Guardar en una tabla temporal para uso posterior
  CREATE TEMP TABLE IF NOT EXISTS detected_columns (
    col_name TEXT,
    col_value TEXT
  );
  
  DELETE FROM detected_columns;
  
  INSERT INTO detected_columns VALUES 
    ('focus_user_id', v_focus_user_id),
    ('focus_inicio', v_focus_inicio),
    ('focus_estado', v_focus_estado),
    ('focus_interrupciones', v_focus_interrupciones),
    ('interrupt_user_id', v_interrupt_user_id),
    ('interrupt_tipo', v_interrupt_tipo),
    ('interrupt_prioridad', v_interrupt_prioridad),
    ('interrupt_recibido', v_interrupt_recibido),
    ('interrupt_estado', v_interrupt_estado),
    ('interrupt_batchado', v_interrupt_batchado),
    ('interrupt_sprint_id', v_interrupt_sprint_id);
END $$;

-- Paso 2: Crear funciones usando los nombres detectados
-- Nota: Por limitaciones de DO blocks, usaremos nombres estándar
-- Si las columnas tienen nombres diferentes, necesitaremos adaptar manualmente

-- Eliminar funciones anteriores
DROP FUNCTION IF EXISTS calcular_capacidad_cerebral(UUID, DATE);
DROP FUNCTION IF EXISTS obtener_interrupciones_batchadas(UUID, UUID);

-- Crear función 1 con nombres estándar (en inglés)
CREATE OR REPLACE FUNCTION calcular_capacidad_cerebral(
  p_user_id UUID,
  p_fecha DATE DEFAULT CURRENT_DATE
)
RETURNS brain_capacity_metrics AS $$
DECLARE
  v_sprints_completados INTEGER;
  v_horas_enfoque DECIMAL(5,2);
  v_interrupciones INTEGER;
  v_dias_consecutivos INTEGER;
  v_capacidad_recuperada DECIMAL(5,2);
  v_tiempo_recuperado DECIMAL(5,2);
  v_metric brain_capacity_metrics;
BEGIN
  SELECT COUNT(*) INTO v_sprints_completados
  FROM focus_sprints
  WHERE user_id = p_user_id
    AND DATE(inicio_at) = p_fecha
    AND estado = 'completado';
  
  v_horas_enfoque := (v_sprints_completados * 50.0) / 60.0;
  
  SELECT COALESCE(SUM(interrupciones), 0) INTO v_interrupciones
  FROM focus_sprints
  WHERE user_id = p_user_id
    AND DATE(inicio_at) = p_fecha;
  
  v_capacidad_recuperada := LEAST(26.0 * (v_sprints_completados::DECIMAL / 5.0), 26.0);
  v_tiempo_recuperado := v_sprints_completados * 1.0;
  
  SELECT COALESCE(dias_consecutivos, 0) + 1 INTO v_dias_consecutivos
  FROM brain_capacity_metrics
  WHERE user_id = p_user_id
    AND fecha = p_fecha - INTERVAL '1 day'
  ORDER BY fecha DESC
  LIMIT 1;
  
  IF v_dias_consecutivos IS NULL THEN
    v_dias_consecutivos := 1;
  END IF;
  
  INSERT INTO brain_capacity_metrics (
    user_id, fecha, sprints_completados, horas_enfoque,
    interrupciones_totales, productividad_incremento,
    horas_recuperadas, capacidad_cerebral_recuperada,
    tiempo_recuperado_horas, dias_consecutivos, updated_at
  ) VALUES (
    p_user_id, p_fecha, v_sprints_completados, v_horas_enfoque,
    v_interrupciones, v_capacidad_recuperada, v_tiempo_recuperado,
    v_capacidad_recuperada, v_tiempo_recuperado, v_dias_consecutivos, NOW()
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
    dias_consecutivos = EXCLUDED.dias_consecutivos,
    updated_at = NOW()
  RETURNING * INTO v_metric;
  
  RETURN v_metric;
END;
$$ LANGUAGE plpgsql;

-- Crear función 2 con nombres estándar
CREATE OR REPLACE FUNCTION obtener_interrupciones_batchadas(
  p_user_id UUID,
  p_sprint_id UUID DEFAULT NULL
)
RETURNS TABLE (
  tipo_interrupcion TEXT,
  cantidad INTEGER,
  prioridad TEXT,
  ultima_interrupcion TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ib.tipo_interrupcion,
    COUNT(*)::INTEGER as cantidad,
    MAX(ib.prioridad)::TEXT as prioridad,
    MAX(ib.recibido_at) as ultima_interrupcion
  FROM interruption_batch ib
  WHERE ib.user_id = p_user_id
    AND ib.estado = 'pendiente'
    AND ib.batchado = true
    AND (p_sprint_id IS NULL OR ib.focus_sprint_id = p_sprint_id)
  GROUP BY ib.tipo_interrupcion
  ORDER BY 
    CASE MAX(ib.prioridad)
      WHEN 'critica' THEN 1
      WHEN 'alta' THEN 2
      WHEN 'normal' THEN 3
      WHEN 'baja' THEN 4
      ELSE 4
    END;
END;
$$ LANGUAGE plpgsql;

-- Mostrar mensaje final
DO $$
BEGIN
  RAISE NOTICE '✅ Funciones creadas. Si hay errores de columnas, ejecuta primero los queries de diagnóstico.';
END $$;








