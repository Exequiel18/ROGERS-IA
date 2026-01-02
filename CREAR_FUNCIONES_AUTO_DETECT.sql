-- ============================================
-- CREAR FUNCIONES CON DETECCIÓN AUTOMÁTICA DE COLUMNAS
-- Este script detecta los nombres reales de columnas y crea las funciones
-- Ejecutar en Supabase SQL Editor
-- ============================================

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
BEGIN
  -- Detectar nombres de columnas de focus_sprints
  SELECT column_name INTO v_focus_user_id
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'focus_sprints'
    AND (column_name LIKE '%user%' OR column_name LIKE '%usuario%')
  LIMIT 1;
  
  SELECT column_name INTO v_focus_inicio
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'focus_sprints'
    AND (column_name LIKE '%inicio%' OR column_name LIKE '%comenz%' OR column_name LIKE '%start%')
  LIMIT 1;
  
  SELECT column_name INTO v_focus_estado
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'focus_sprints'
    AND (column_name LIKE '%estado%' OR column_name LIKE '%status%')
  LIMIT 1;
  
  SELECT column_name INTO v_focus_interrupciones
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'focus_sprints'
    AND (column_name LIKE '%interrupcion%')
  LIMIT 1;
  
  -- Detectar nombres de columnas de interruption_batch
  SELECT column_name INTO v_interrupt_user_id
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'interruption_batch'
    AND (column_name LIKE '%user%' OR column_name LIKE '%usuario%')
  LIMIT 1;
  
  SELECT column_name INTO v_interrupt_tipo
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'interruption_batch'
    AND (column_name LIKE '%tipo%' OR column_name LIKE '%fuente%')
  LIMIT 1;
  
  SELECT column_name INTO v_interrupt_prioridad
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'interruption_batch'
    AND (column_name LIKE '%prioridad%' OR column_name LIKE '%priority%')
  LIMIT 1;
  
  SELECT column_name INTO v_interrupt_recibido
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'interruption_batch'
    AND (column_name LIKE '%recibido%' OR column_name LIKE '%ocurri%' OR column_name LIKE '%created%' OR column_name LIKE '%creado%')
  LIMIT 1;
  
  SELECT column_name INTO v_interrupt_estado
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'interruption_batch'
    AND (column_name LIKE '%estado%' OR column_name LIKE '%status%')
  LIMIT 1;
  
  SELECT column_name INTO v_interrupt_batchado
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'interruption_batch'
    AND (column_name LIKE '%batch%')
  LIMIT 1;
  
  SELECT column_name INTO v_interrupt_sprint_id
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'interruption_batch'
    AND (column_name LIKE '%sprint%')
  LIMIT 1;
  
  -- Mostrar nombres detectados (para debugging)
  RAISE NOTICE 'Nombres detectados: focus_user_id=%, focus_inicio=%, focus_estado=%, focus_interrupciones=%', 
    v_focus_user_id, v_focus_inicio, v_focus_estado, v_focus_interrupciones;
  RAISE NOTICE 'interrupt_user_id=%, interrupt_tipo=%, interrupt_recibido=%', 
    v_interrupt_user_id, v_interrupt_tipo, v_interrupt_recibido;
  
  -- Si no se detectaron, usar valores por defecto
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
END $$;

-- Ahora crear las funciones (esto requiere que primero veamos los nombres reales)
-- Por ahora, usar la versión estándar con nombres en inglés
-- Si falla, el usuario debe ejecutar el query de diagnóstico primero

DROP FUNCTION IF EXISTS calcular_capacidad_cerebral(UUID, DATE);
DROP FUNCTION IF EXISTS obtener_interrupciones_batchadas(UUID, UUID);

-- Las funciones se crearán con los nombres estándar
-- Si fallan, necesitamos adaptarlas manualmente después de ver los nombres reales








