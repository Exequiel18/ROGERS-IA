/**
 * Script para conectarse a PostgreSQL y generar funciones automáticamente
 * Necesita DATABASE_URL con contraseña o pedirla interactivamente
 */

import { Client } from 'pg'
import { writeFileSync } from 'fs'

async function main() {
  console.log('\n🔍 CONECTANDO A POSTGRESQL PARA OBTENER COLUMNAS\n')
  console.log('='.repeat(60))

  // Intentar obtener DATABASE_URL de argumentos o variable de entorno
  let dbUrl = process.env.DATABASE_URL || process.argv[2]

  if (!dbUrl) {
    console.log('\n⚠️  No se encontró DATABASE_URL\n')
    console.log('📋 OPCIONES:\n')
    console.log('1. Ejecutar con contraseña como argumento:')
    console.log('   npx tsx scripts/connect-and-fix-functions.ts "TU_PASSWORD"\n')
    console.log('2. Configurar DATABASE_URL en .env.local:')
    console.log('   DATABASE_URL=postgresql://postgres:TU_PASSWORD@db.phcfmhxlixdogveondji.supabase.co:5432/postgres\n')
    console.log('3. Ejecutar SQL manualmente:')
    console.log('   Ver archivo: OBTENER_COLUMNAS_EXACTAS.sql\n')
    process.exit(0)
  }

  // Si el usuario pasó solo la contraseña, construir la URL completa
  if (!dbUrl.startsWith('postgresql://')) {
    const password = dbUrl
    dbUrl = `postgresql://postgres:${password}@db.phcfmhxlixdogveondji.supabase.co:5432/postgres`
  }

  const client = new Client({
    connectionString: dbUrl,
    ssl: {
      rejectUnauthorized: false,
    },
    connectionTimeoutMillis: 30000,
  })

  try {
    console.log('🔌 Conectando a Supabase PostgreSQL...')
    await client.connect()
    console.log('✅ Conectado exitosamente\n')

    // Obtener columnas de focus_sprints
    console.log('📊 Obteniendo columnas de focus_sprints...')
    const fsResult = await client.query(`
      SELECT 
        quote_ident(column_name) as nombre_sql,
        column_name as nombre_original,
        data_type,
        ordinal_position
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'focus_sprints'
      ORDER BY ordinal_position;
    `)

    // Obtener columnas de interruption_batch
    console.log('📊 Obteniendo columnas de interruption_batch...')
    const ibResult = await client.query(`
      SELECT 
        quote_ident(column_name) as nombre_sql,
        column_name as nombre_original,
        data_type,
        ordinal_position
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'interruption_batch'
      ORDER BY ordinal_position;
    `)

    console.log('\n✅ Columnas obtenidas exitosamente\n')

    // Mostrar resultados
    console.log('📋 FOCUS_SPRINTS:')
    fsResult.rows.forEach((row: any) => {
      console.log(`   ${row.nombre_sql} (${row.data_type})`)
    })

    console.log('\n📋 INTERRUPTION_BATCH:')
    ibResult.rows.forEach((row: any) => {
      console.log(`   ${row.nombre_sql} (${row.data_type})`)
    })

    // Mapear columnas a nombres esperados
    const fsMap: Record<string, string> = {}
    const ibMap: Record<string, string> = {}

    fsResult.rows.forEach((row: any) => {
      const orig = row.nombre_original.toLowerCase()
      const sqlName = row.nombre_sql
      
      if (orig.includes('usuario') || orig.includes('user') || orig === 'user_id') {
        fsMap['user_id'] = sqlName
      }
      if (orig.includes('inicio') || orig.includes('start') || orig.includes('comenzó') || orig === 'start_time') {
        fsMap['start_time'] = sqlName
      }
      if (orig.includes('fin') || orig.includes('end') || orig === 'end_time') {
        fsMap['end_time'] = sqlName
      }
      if (orig.includes('terminado') || orig.includes('completed') || orig === 'completed_successfully') {
        fsMap['completed'] = sqlName
      }
      if (orig.includes('interrupcion') || orig.includes('interruption') || orig.includes('número')) {
        fsMap['interrupciones'] = sqlName
      }
    })

    ibResult.rows.forEach((row: any) => {
      const orig = row.nombre_original.toLowerCase()
      const sqlName = row.nombre_sql
      
      if (orig.includes('usuario') || orig.includes('user') || orig === 'user_id') {
        ibMap['user_id'] = sqlName
      }
      if (orig.includes('fuente') || orig.includes('source') || orig === 'source_app') {
        ibMap['source'] = sqlName
      }
      if (orig.includes('ocurri') || orig.includes('batched') || orig.includes('batched_at')) {
        ibMap['batched_at'] = sqlName
      }
      if (orig.includes('mensaje') || orig.includes('message') || orig === 'message_content') {
        ibMap['message'] = sqlName
      }
      if (orig.includes('sprint') || orig.includes('session') || orig === 'focus_session_id') {
        ibMap['session_id'] = sqlName
      }
    })

    console.log('\n🔧 Generando funciones con nombres exactos...\n')

    // Verificar que tenemos las columnas críticas
    if (!fsMap['user_id'] || !fsMap['start_time'] || !fsMap['completed']) {
      console.log('⚠️  Advertencia: Faltan columnas críticas en focus_sprints')
      console.log('   Mapeos encontrados:', fsMap)
    }
    if (!ibMap['user_id'] || !ibMap['source'] || !ibMap['batched_at']) {
      console.log('⚠️  Advertencia: Faltan columnas críticas en interruption_batch')
      console.log('   Mapeos encontrados:', ibMap)
    }

    // Generar funciones SQL
    const funcionesSQL = `-- ============================================
-- FUNCIONES GENERADAS AUTOMÁTICAMENTE CON NOMBRES EXACTOS
-- Fecha: ${new Date().toISOString()}
-- ============================================

-- Eliminar funciones si existen
DROP FUNCTION IF EXISTS calcular_capacidad_cerebral(UUID, DATE);
DROP FUNCTION IF EXISTS obtener_interrupciones_batchadas(UUID, UUID);

-- ============================================
-- FUNCIÓN 1: Calcular Capacidad Cerebral
-- ============================================
CREATE OR REPLACE FUNCTION calcular_capacidad_cerebral(
  p_user_id UUID,
  p_fecha DATE DEFAULT CURRENT_DATE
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
  -- Obtener sprints completados y minutos de enfoque del día
  SELECT 
    COALESCE(COUNT(*) FILTER (WHERE ${fsMap['completed'] || 'completed_successfully'} = true), 0),
    COALESCE(SUM(
      CASE 
        WHEN ${fsMap['end_time'] || 'end_time'} IS NOT NULL AND ${fsMap['start_time'] || 'start_time'} IS NOT NULL
        THEN EXTRACT(EPOCH FROM (${fsMap['end_time'] || 'end_time'} - ${fsMap['start_time'] || 'start_time'})) / 60
        ELSE 50  -- Default 50 minutos si no hay end_time
      END
    )::INTEGER, 0)
  INTO v_sprints_completados, v_minutos_enfoque
  FROM focus_sprints
  WHERE ${fsMap['user_id'] || 'user_id'} = p_user_id
    AND DATE(${fsMap['start_time'] || 'start_time'}) = p_fecha
    AND ${fsMap['completed'] || 'completed_successfully'} = true;

  -- Calcular capacidad recuperada (26% máximo, proporcional a sprints completados)
  -- Cada 5 sprints = 26% de capacidad recuperada
  v_capacidad_recuperada := LEAST(26.0 * (v_sprints_completados::NUMERIC / 5.0), 26.0);

  -- Calcular LITs evitados (interrupciones batched del día)
  SELECT COALESCE(COUNT(*), 0)
  INTO v_lits_evitados
  FROM interruption_batch
  WHERE ${ibMap['user_id'] || 'user_id'} = p_user_id
    AND DATE(${ibMap['batched_at'] || 'batched_at'}) = p_fecha
    AND released_at IS NULL;

  RETURN QUERY SELECT 
    v_capacidad_recuperada,
    v_minutos_enfoque,
    v_lits_evitados,
    v_sprints_completados;
END;
$$;

-- ============================================
-- FUNCIÓN 2: Obtener Interrupciones Batchadas
-- ============================================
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
    ${ibMap['message'] || 'message_content'}::TEXT as mensaje,
    ${ibMap['source'] || 'source_app'}::TEXT as fuente_app,
    ${ibMap['batched_at'] || 'batched_at'} as ocurrio_en
  FROM interruption_batch ib
  WHERE ib.${ibMap['user_id'] || 'user_id'} = p_user_id
    AND (${ibMap['session_id'] || 'focus_session_id'} = p_focus_session_id OR p_focus_session_id IS NULL)
    AND ib.${ibMap['batched_at'] || 'batched_at'} IS NOT NULL
    AND ib.released_at IS NULL
  ORDER BY ib.${ibMap['batched_at'] || 'batched_at'} ASC;
END;
$$;

-- ============================================
-- VERIFICACIÓN
-- ============================================
SELECT 'Funciones creadas exitosamente' as status;
`

    writeFileSync('FUNCIONES_FINALES_AUTO_GENERADAS.sql', funcionesSQL)
    
    console.log('✅ Funciones generadas: FUNCIONES_FINALES_AUTO_GENERADAS.sql\n')
    console.log('📋 Mapeos utilizados:')
    console.log('   focus_sprints:')
    Object.entries(fsMap).forEach(([key, value]) => {
      console.log(`     ${key} -> ${value}`)
    })
    console.log('   interruption_batch:')
    Object.entries(ibMap).forEach(([key, value]) => {
      console.log(`     ${key} -> ${value}`)
    })
    
    console.log('\n✅ Ejecutar FUNCIONES_FINALES_AUTO_GENERADAS.sql en Supabase SQL Editor\n')

  } catch (error: any) {
    console.error('\n❌ Error:', error.message)
    if (error.message.includes('password') || error.message.includes('authentication')) {
      console.log('\n💡 Error de autenticación. Verificar contraseña de PostgreSQL\n')
    }
    process.exit(1)
  } finally {
    await client.end()
  }
}

main()



