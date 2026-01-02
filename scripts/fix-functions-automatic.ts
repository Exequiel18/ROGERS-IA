/**
 * Script para obtener nombres reales de columnas y generar funciones automáticamente
 * Ejecutar: tsx scripts/fix-functions-automatic.ts
 */

import { Client } from 'pg'
import { readFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'

// Cargar variables de entorno
const envPath = resolve(process.cwd(), '.env.local')
try {
  const envContent = readFileSync(envPath, 'utf-8')
  envContent.split('\n').forEach((line) => {
    const trimmed = line.trim()
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=')
      if (key && valueParts.length > 0) {
        const value = valueParts.join('=').replace(/^["']|["']$/g, '')
        if (!process.env[key]) {
          process.env[key] = value
        }
      }
    }
  })
} catch (error) {
  console.warn('⚠️  No se pudo cargar .env.local')
}

async function main() {
  console.log('\n🔍 OBTENIENDO NOMBRES REALES DE COLUMNAS\n')
  console.log('='.repeat(60))

  // Intentar obtener DATABASE_URL
  const dbUrl = process.env.DATABASE_URL || process.env.SUPABASE_DB_URL

  if (!dbUrl) {
    console.error('\n❌ Error: DATABASE_URL o SUPABASE_DB_URL no configurado')
    console.log('\n📋 Configurar en .env.local:')
    console.log('   DATABASE_URL=postgresql://postgres:[PASSWORD]@db.phcfmhxlixdogveondji.supabase.co:5432/postgres')
    console.log('\n   Obtener la contraseña en: https://app.supabase.com → Settings → Database\n')
    process.exit(1)
  }

  const client = new Client({
    connectionString: dbUrl,
    ssl: { rejectUnauthorized: false },
  })

  try {
    await client.connect()
    console.log('✅ Conectado a Supabase\n')

    // Obtener columnas de focus_sprints
    console.log('📊 Obteniendo columnas de focus_sprints...\n')
    const focusColumnsResult = await client.query(`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'focus_sprints'
      ORDER BY ordinal_position;
    `)

    const focusColumns = focusColumnsResult.rows
    console.log(`   ✅ ${focusColumns.length} columnas encontradas:`)
    focusColumns.forEach((col: any) => {
      console.log(`      - ${col.column_name} (${col.data_type})`)
    })

    // Obtener columnas de interruption_batch
    console.log('\n📊 Obteniendo columnas de interruption_batch...\n')
    const interruptionColumnsResult = await client.query(`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'interruption_batch'
      ORDER BY ordinal_position;
    `)

    const interruptionColumns = interruptionColumnsResult.rows
    console.log(`   ✅ ${interruptionColumns.length} columnas encontradas:`)
    interruptionColumns.forEach((col: any) => {
      console.log(`      - ${col.column_name} (${col.data_type})`)
    })

    // Mapear nombres de columnas (buscar equivalentes)
    const findColumn = (columns: any[], possibleNames: string[]) => {
      for (const name of possibleNames) {
        const found = columns.find((c: any) => 
          c.column_name.toLowerCase() === name.toLowerCase() ||
          c.column_name === name
        )
        if (found) return found.column_name
      }
      return null
    }

    const focusUserId = findColumn(focusColumns, ['user_id', 'ID de usuario', 'id_de_usuario']) || 'user_id'
    const focusInicioAt = findColumn(focusColumns, ['inicio_at', 'comenzó_en', 'inicio_en', 'start_time']) || 'inicio_at'
    const focusEstado = findColumn(focusColumns, ['estado', 'status', 'state']) || 'estado'
    const focusInterrupciones = findColumn(focusColumns, ['interrupciones', 'número de interrupcio', 'interrupciones_count']) || 'interrupciones'

    const interruptUserId = findColumn(interruptionColumns, ['user_id', 'ID de usuario', 'id_de_usuario']) || 'user_id'
    const interruptTipo = findColumn(interruptionColumns, ['tipo_interrupcion', 'fuente', 'tipo']) || 'tipo_interrupcion'
    const interruptPrioridad = findColumn(interruptionColumns, ['prioridad', 'priority']) || 'prioridad'
    const interruptRecibidoAt = findColumn(interruptionColumns, ['recibido_at', 'ocurrió_en', 'created_at', 'creado_en']) || 'recibido_at'
    const interruptEstado = findColumn(interruptionColumns, ['estado', 'status', 'state']) || 'estado'
    const interruptBatchado = findColumn(interruptionColumns, ['batchado', 'batched', 'is_batched']) || 'batchado'
    const interruptSprintId = findColumn(interruptionColumns, ['focus_sprint_id', 'id_de_sprint', 'sprint_id']) || 'focus_sprint_id'

    console.log('\n🔧 Generando funciones con nombres detectados...\n')

    // Generar SQL con los nombres correctos
    const functionsSQL = `-- ============================================
-- FUNCIONES GENERADAS AUTOMÁTICAMENTE
-- Nombres de columnas detectados: ${new Date().toISOString()}
-- ============================================

DROP FUNCTION IF EXISTS calcular_capacidad_cerebral(UUID, DATE);
DROP FUNCTION IF EXISTS obtener_interrupciones_batchadas(UUID, UUID);

-- ============================================
-- FUNCIÓN 1: Calcular Capacidad Cerebral Recuperada
-- ============================================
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
  -- Calcular sprints completados hoy
  SELECT COUNT(*) INTO v_sprints_completados
  FROM focus_sprints
  WHERE "${focusUserId}" = p_user_id
    AND DATE("${focusInicioAt}") = p_fecha
    AND "${focusEstado}" = 'completado';
  
  -- Calcular horas de enfoque
  v_horas_enfoque := (v_sprints_completados * 50.0) / 60.0;
  
  -- Calcular interrupciones totales
  SELECT COALESCE(SUM("${focusInterrupciones}"), 0) INTO v_interrupciones
  FROM focus_sprints
  WHERE "${focusUserId}" = p_user_id
    AND DATE("${focusInicioAt}") = p_fecha;
  
  -- Calcular capacidad cerebral recuperada (26% incremento)
  v_capacidad_recuperada := LEAST(26.0 * (v_sprints_completados::DECIMAL / 5.0), 26.0);
  v_tiempo_recuperado := v_sprints_completados * 1.0;
  
  -- Calcular días consecutivos
  SELECT COALESCE(dias_consecutivos, 0) + 1 INTO v_dias_consecutivos
  FROM brain_capacity_metrics
  WHERE user_id = p_user_id
    AND fecha = p_fecha - INTERVAL '1 day'
  ORDER BY fecha DESC
  LIMIT 1;
  
  IF v_dias_consecutivos IS NULL THEN
    v_dias_consecutivos := 1;
  END IF;
  
  -- Insertar o actualizar métrica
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

-- ============================================
-- FUNCIÓN 2: Obtener Interrupciones Batchadas
-- ============================================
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
    ib."${interruptTipo}"::TEXT as tipo_interrupcion,
    COUNT(*)::INTEGER as cantidad,
    COALESCE(MAX(ib."${interruptPrioridad}")::TEXT, 'normal')::TEXT as prioridad,
    MAX(ib."${interruptRecibidoAt}") as ultima_interrupcion
  FROM interruption_batch ib
  WHERE ib."${interruptUserId}" = p_user_id
    AND ib."${interruptEstado}" = 'pendiente'
    AND ib."${interruptBatchado}" = true
    AND (p_sprint_id IS NULL OR ib."${interruptSprintId}" = p_sprint_id)
  GROUP BY ib."${interruptTipo}"
  ORDER BY 
    CASE COALESCE(MAX(ib."${interruptPrioridad}"), 'normal')
      WHEN 'critica' THEN 1
      WHEN 'alta' THEN 2
      WHEN 'normal' THEN 3
      WHEN 'baja' THEN 4
      ELSE 4
    END;
END;
$$ LANGUAGE plpgsql;
`

    writeFileSync('FUNCIONES_AUTO_GENERADAS.sql', functionsSQL)
    console.log('✅ Archivo FUNCIONES_AUTO_GENERADAS.sql creado\n')

    // Intentar ejecutar las funciones directamente
    console.log('🚀 Ejecutando funciones en Supabase...\n')
    try {
      await client.query(functionsSQL)
      console.log('✅ Funciones creadas exitosamente en Supabase!\n')
    } catch (error: any) {
      console.log('⚠️  Error al ejecutar funciones directamente:')
      console.log(`   ${error.message}\n`)
      console.log('📋 Se creó el archivo FUNCIONES_AUTO_GENERADAS.sql')
      console.log('   Ejecutarlo manualmente en Supabase SQL Editor\n')
    }

    await client.end()
    console.log('✅ Proceso completado\n')

  } catch (error: any) {
    console.error('\n❌ Error:', error.message)
    if (client) await client.end()
    process.exit(1)
  }
}

main()








