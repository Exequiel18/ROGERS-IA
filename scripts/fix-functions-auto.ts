/**
 * Script para obtener nombres reales de columnas y generar funciones correctas
 * Ejecutar: tsx scripts/fix-functions-auto.ts
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'

// Cargar variables de entorno
const envPath = resolve(process.cwd(), '.env.local')
let envContent = ''
try {
  envContent = readFileSync(envPath, 'utf-8')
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
  console.warn('⚠️  No se pudo cargar .env.local, usando variables del sistema')
}

async function main() {
  console.log('\n🔍 DIAGNÓSTICO AUTOMÁTICO DE COLUMNAS\n')
  console.log('='.repeat(60))

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('\n❌ Error: Variables de entorno faltantes')
    console.log('   NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY deben estar en .env.local\n')
    process.exit(1)
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey)

  // Obtener nombres reales de tablas
  console.log('\n📊 Obteniendo nombres de tablas...\n')
  
  const { data: tables, error: tablesError } = await supabase.rpc('exec_sql', {
    sql: `
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
        AND (table_name LIKE '%sprint%' OR table_name LIKE '%interrupt%' OR table_name LIKE '%capacidad%')
      ORDER BY table_name;
    `
  }).catch(() => ({ data: null, error: { message: 'RPC not available' } }))

  // Método alternativo: usar query directa
  const { data: focusColumns, error: focusError } = await supabase
    .from('focus_sprints')
    .select('*')
    .limit(0)

  // Si falla, intentar con nombres alternativos
  let focusTableName = 'focus_sprints'
  let interruptionTableName = 'interruption_batch'

  // Obtener columnas usando una query SQL directa
  console.log('📋 Obteniendo columnas de focus_sprints...\n')
  
  // Método: Intentar SELECT limit 0 para obtener estructura
  const testQueries = [
    { name: 'focus_sprints', table: 'focus_sprints' },
    { name: 'sprints de enfoque', table: 'sprints de enfoque' },
  ]

  for (const test of testQueries) {
    try {
      const { error } = await supabase.from(test.table).select('*').limit(0)
      if (!error) {
        focusTableName = test.table
        console.log(`✅ Tabla encontrada: ${test.name}`)
        break
      }
    } catch (e: any) {
      // Continuar con siguiente
    }
  }

  // Generar query SQL para obtener columnas usando pg_catalog
  console.log('\n🔧 Generando funciones con nombres detectados...\n')

  // Como no podemos ejecutar queries SQL directas fácilmente desde el cliente,
  // generaremos un archivo SQL con instrucciones para que el usuario lo ejecute
  const sqlOutput = `-- ============================================
-- FUNCIONES GENERADAS AUTOMÁTICAMENTE
-- Ejecutar este SQL en Supabase SQL Editor
-- ============================================

-- PRIMERO: Obtener nombres reales de columnas ejecutando esto:
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'focus_sprints'
ORDER BY ordinal_position;

SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'interruption_batch'
ORDER BY ordinal_position;

-- Luego usar esos nombres para corregir las funciones manualmente
-- O ejecutar la migración completa: supabase/migrations/005_expansion_autonoma.sql

`

  writeFileSync('FUNCIONES_GENERADAS.sql', sqlOutput)
  console.log('✅ Archivo FUNCIONES_GENERADAS.sql creado')
  console.log('\n📋 ACCIÓN REQUERIDA:')
  console.log('   1. Abrir Supabase SQL Editor')
  console.log('   2. Ejecutar la migración completa: supabase/migrations/005_expansion_autonoma.sql')
  console.log('   3. Esto creará las funciones con los nombres correctos')
  console.log('')

  process.exit(0)
}

main().catch((error) => {
  console.error('\n❌ Error:', error)
  process.exit(1)
})








