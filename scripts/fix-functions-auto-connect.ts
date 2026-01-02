/**
 * Script para obtener nombres de columnas y generar funciones automáticamente
 * Conecta directamente a PostgreSQL usando DATABASE_URL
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
  // Continuar
}

async function main() {
  console.log('\n🔍 OBTENIENDO NOMBRES EXACTOS Y GENERANDO FUNCIONES\n')
  console.log('='.repeat(60))

  // Intentar obtener DATABASE_URL
  const dbUrl = process.env.DATABASE_URL || process.env.SUPABASE_DB_URL

  if (!dbUrl || dbUrl.includes('[YOUR-PASSWORD]') || dbUrl.includes('[PASSWORD]')) {
    console.log('⚠️  DATABASE_URL no configurado o tiene placeholder de contraseña\n')
    console.log('📋 OPCIONES:\n')
    console.log('1. Configurar DATABASE_URL en .env.local:')
    console.log('   DATABASE_URL=postgresql://postgres:TU_PASSWORD@db.phcfmhxlixdogveondji.supabase.co:5432/postgres\n')
    console.log('2. O ejecutar el SQL generado manualmente en Supabase SQL Editor\n')
    
    // Generar SQL para ejecución manual
    const sqlQuery = `-- ============================================
-- OBTENER NOMBRES EXACTOS DE COLUMNAS
-- Ejecutar este query en Supabase SQL Editor
-- ============================================

-- Para focus_sprints
SELECT quote_ident(column_name) as nombre_sql, column_name as nombre_original, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'focus_sprints'
ORDER BY ordinal_position;

-- Para interruption_batch
SELECT quote_ident(column_name) as nombre_sql, column_name as nombre_original, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'interruption_batch'
ORDER BY ordinal_position;
`
    
    writeFileSync('OBTENER_NOMBRES_EXACTOS_COMPLETOS.sql', sqlQuery)
    console.log('✅ SQL generado: OBTENER_NOMBRES_EXACTOS_COMPLETOS.sql')
    console.log('   Ejecutá este SQL en Supabase y pegame TODOS los resultados\n')
    process.exit(0)
  }

  // Crear cliente PostgreSQL
  const client = new Client({
    connectionString: dbUrl,
    ssl: {
      rejectUnauthorized: false,
    },
    connectionTimeoutMillis: 30000,
  })

  try {
    await client.connect()
    console.log('✅ Conectado a Supabase PostgreSQL\n')

    // Obtener columnas de focus_sprints
    console.log('📊 Obteniendo columnas de focus_sprints...')
    const focusSprintsColumns = await client.query(`
      SELECT quote_ident(column_name) as nombre_sql, column_name as nombre_original, data_type, ordinal_position
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'focus_sprints'
      ORDER BY ordinal_position;
    `)

    // Obtener columnas de interruption_batch
    console.log('📊 Obteniendo columnas de interruption_batch...')
    const interruptionBatchColumns = await client.query(`
      SELECT quote_ident(column_name) as nombre_sql, column_name as nombre_original, data_type, ordinal_position
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'interruption_batch'
      ORDER BY ordinal_position;
    `)

    console.log('\n✅ Columnas obtenidas\n')
    console.log('📋 FOCUS_SPRINTS:')
    focusSprintsColumns.rows.forEach((row: any) => {
      console.log(`   ${row.nombre_sql} (${row.data_type})`)
    })
    console.log('\n📋 INTERRUPTION_BATCH:')
    interruptionBatchColumns.rows.forEach((row: any) => {
      console.log(`   ${row.nombre_sql} (${row.data_type})`)
    })

    // Mapear columnas comunes
    const fsMap: Record<string, string> = {}
    const ibMap: Record<string, string> = {}

    focusSprintsColumns.rows.forEach((row: any) => {
      const orig = row.nombre_original
      if (orig.toLowerCase().includes('usuario') || orig.toLowerCase().includes('user')) {
        fsMap['user_id'] = row.nombre_sql
      }
      if (orig.toLowerCase().includes('inicio') || orig.toLowerCase().includes('start') || orig.toLowerCase().includes('comenzó')) {
        fsMap['start_time'] = row.nombre_sql
      }
      if (orig.toLowerCase().includes('terminado') || orig.toLowerCase().includes('completed') || orig.toLowerCase().includes('fin')) {
        fsMap['completed'] = row.nombre_sql
      }
      if (orig.toLowerCase().includes('interrupcion') || orig.toLowerCase().includes('interruption')) {
        fsMap['interrupciones'] = row.nombre_sql
      }
    })

    interruptionBatchColumns.rows.forEach((row: any) => {
      const orig = row.nombre_original
      if (orig.toLowerCase().includes('usuario') || orig.toLowerCase().includes('user')) {
        ibMap['user_id'] = row.nombre_sql
      }
      if (orig.toLowerCase().includes('fuente') || orig.toLowerCase().includes('source')) {
        ibMap['source'] = row.nombre_sql
      }
      if (orig.toLowerCase().includes('ocurri') || orig.toLowerCase().includes('occurred') || orig.toLowerCase().includes('batched')) {
        ibMap['batched_at'] = row.nombre_sql
      }
      if (orig.toLowerCase().includes('lote') || orig.toLowerCase().includes('batch')) {
        ibMap['batch_key'] = row.nombre_sql
      }
    })

    console.log('\n🔧 Generando funciones con nombres exactos...\n')

    // Generar funciones con nombres exactos
    const funcionesSQL = `-- ============================================
-- FUNCIONES GENERADAS AUTOMÁTICAMENTE
-- Ejecutar en Supabase SQL Editor
-- ============================================

-- Eliminar funciones si existen
DROP FUNCTION IF EXISTS calcular_capacidad_cerebral(UUID, DATE);
DROP FUNCTION IF EXISTS obtener_interrupciones_batchadas(UUID, UUID);

-- Función 1: calcular_capacidad_cerebral
CREATE OR REPLACE FUNCTION calcular_capacidad_cerebral(
  p_user_id UUID,
  p_fecha DATE
)
RETURNS TABLE (
  capacidad_recuperada NUMERIC,
  minutos_enfoque INTEGER,
  lits_evitados INTEGER,
  sprints_completados INTEGER
) 
LANGUAGE plpgsql
AS $$
DECLARE
  v_minutos_enfoque INTEGER := 0;
  v_sprints_completados INTEGER := 0;
  v_capacidad_recuperada NUMERIC := 0;
  v_lits_evitados INTEGER := 0;
BEGIN
  -- Obtener minutos de enfoque y sprints completados del día
  SELECT 
    COALESCE(SUM(EXTRACT(EPOCH FROM (${fsMap['start_time'] || 'start_time'} - ${fsMap['start_time'] || 'start_time'})) / 60)::INTEGER, 0),
    COALESCE(COUNT(*) FILTER (WHERE ${fsMap['completed'] || 'completed'} = true), 0)
  INTO v_minutos_enfoque, v_sprints_completados
  FROM focus_sprints
  WHERE ${fsMap['user_id'] || 'user_id'} = p_user_id
    AND DATE(${fsMap['start_time'] || 'start_time'}) = p_fecha
    AND ${fsMap['completed'] || 'completed'} = true;

  -- Calcular capacidad recuperada (26% máximo, proporcional a sprints completados)
  v_capacidad_recuperada := LEAST(26.0 * (v_sprints_completados::NUMERIC / 5.0), 26.0);

  -- Calcular LITs evitados (interrupciones batched)
  SELECT COALESCE(COUNT(*), 0)
  INTO v_lits_evitados
  FROM interruption_batch
  WHERE ${ibMap['user_id'] || 'user_id'} = p_user_id
    AND DATE(${ibMap['batched_at'] || 'batched_at'}) = p_fecha;

  RETURN QUERY SELECT 
    v_capacidad_recuperada,
    v_minutos_enfoque,
    v_lits_evitados,
    v_sprints_completados;
END;
$$;

-- Función 2: obtener_interrupciones_batchadas
CREATE OR REPLACE FUNCTION obtener_interrupciones_batchadas(
  p_user_id UUID,
  p_focus_session_id UUID
)
RETURNS TABLE (
  mensaje TEXT,
  fuente_app TEXT,
  ocurrio_en TIMESTAMPTZ
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ib.message_content::TEXT as mensaje,
    ib.${ibMap['source'] || 'source'}::TEXT as fuente_app,
    ib.${ibMap['batched_at'] || 'batched_at'} as ocurrio_en
  FROM interruption_batch ib
  WHERE ib.${ibMap['user_id'] || 'user_id'} = p_user_id
    AND ib.focus_session_id = p_focus_session_id
    AND ib.${ibMap['batched_at'] || 'batched_at'} IS NOT NULL
    AND ib.released_at IS NULL
  ORDER BY ib.${ibMap['batched_at'] || 'batched_at'} ASC;
END;
$$;
`

    writeFileSync('FUNCIONES_GENERADAS_AUTO.sql', funcionesSQL)
    console.log('✅ Funciones generadas: FUNCIONES_GENERADAS_AUTO.sql')
    console.log('\n⚠️  REVISAR ANTES DE EJECUTAR:')
    console.log('   El script usa mapeos automáticos. Verificar que los nombres sean correctos.\n')
    console.log('📋 Mapeos detectados:')
    console.log('   focus_sprints:')
    Object.entries(fsMap).forEach(([key, value]) => {
      console.log(`     ${key} -> ${value}`)
    })
    console.log('   interruption_batch:')
    Object.entries(ibMap).forEach(([key, value]) => {
      console.log(`     ${key} -> ${value}`)
    })
    console.log('\n')

  } catch (error: any) {
    console.error('\n❌ Error:', error.message)
    process.exit(1)
  } finally {
    await client.end()
  }
}

main()








