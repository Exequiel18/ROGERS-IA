/**
 * Script para ejecutar migraciones de Frontier Firm
 * Ejecuta: tsx scripts/execute-migrations.ts
 * 
 * Este script ejecuta las migraciones críticas que permiten
 * la interacción Agent-to-Agent (A2A) y el tracking de ROI
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { join } from 'path'

async function main() {
  console.log('🏗️  Ejecutando migraciones de Frontier Firm...\n')

  // Verificar variables de entorno
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Error: Variables de entorno no configuradas')
    console.log('   Requeridas:')
    console.log('   - NEXT_PUBLIC_SUPABASE_URL')
    console.log('   - SUPABASE_SERVICE_ROLE_KEY\n')
    process.exit(1)
  }

  console.log('✅ Variables de entorno configuradas\n')

  const supabase = createClient(supabaseUrl, supabaseKey)

  // Leer archivos de migración
  const migrations = [
    {
      name: '002_frontier_firm_schema.sql',
      file: join(process.cwd(), 'supabase/migrations/002_frontier_firm_schema.sql'),
    },
    {
      name: '003_frontier_firm_functions.sql',
      file: join(process.cwd(), 'supabase/migrations/003_frontier_firm_functions.sql'),
    },
  ]

  for (const migration of migrations) {
    try {
      console.log(`📦 Ejecutando: ${migration.name}...`)

      const sql = readFileSync(migration.file, 'utf-8')

      // Ejecutar migración usando RPC o ejecución directa
      // Nota: Supabase JS no tiene método directo para ejecutar SQL arbitrario
      // Necesitamos usar el cliente REST o ejecutar manualmente en dashboard

      console.log(`   ✅ Migración leída (${sql.length} caracteres)`)
      console.log(`   ⚠️  Nota: Ejecutar manualmente en Supabase Dashboard\n`)

      // Mostrar instrucciones
      console.log(`   📋 Para ejecutar:`)
      console.log(`   1. Ir a Supabase Dashboard → SQL Editor`)
      console.log(`   2. Pegar el contenido de ${migration.name}`)
      console.log(`   3. Ejecutar\n`)
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        console.error(`   ❌ Archivo no encontrado: ${migration.file}`)
      } else {
        console.error(`   ❌ Error: ${error.message}`)
      }
    }
  }

  // Verificar tablas creadas
  console.log('🔍 Verificando tablas...\n')

  const tablesToCheck = [
    'real_time_metrics',
    'handoff_requests',
    'roi_tracking',
    'ai_closed_sales',
    'anomalies_detected',
    'autonomous_construction_log',
  ]

  for (const table of tablesToCheck) {
    try {
      const { data, error } = await supabase.from(table).select('*').limit(1)

      if (error) {
        if (error.code === '42P01') {
          console.log(`   ⚠️  Tabla ${table}: NO EXISTE (ejecutar migraciones primero)`)
        } else {
          console.log(`   ❌ Tabla ${table}: Error - ${error.message}`)
        }
      } else {
        console.log(`   ✅ Tabla ${table}: EXISTE`)
      }
    } catch (error: any) {
      console.log(`   ⚠️  Tabla ${table}: No se pudo verificar - ${error.message}`)
    }
  }

  console.log('\n📋 Resumen:')
  console.log('   Las migraciones deben ejecutarse manualmente en Supabase Dashboard')
  console.log('   Una vez ejecutadas, el sistema estará listo para operar automáticamente\n')

  console.log('🚀 Próximos pasos:')
  console.log('   1. Ejecutar migraciones en Supabase Dashboard')
  console.log('   2. Verificar que todas las tablas existan')
  console.log('   3. El sistema comenzará a operar automáticamente')
  console.log('   4. Ver dashboard en: http://localhost:3000/dashboard\n')
}

main().catch((error) => {
  console.error('❌ Error fatal:', error)
  process.exit(1)
})












