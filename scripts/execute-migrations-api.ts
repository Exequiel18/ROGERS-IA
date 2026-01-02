/**
 * Script para ejecutar migraciones usando API REST de Supabase
 * No requiere conexión directa a PostgreSQL
 * Ejecuta: tsx scripts/execute-migrations-api.ts
 */

import { readFileSync } from 'fs'
import { join } from 'path'

async function main() {
  console.log('🏗️  Ejecutando migraciones usando API REST de Supabase...\n')

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Error: Variables de entorno no configuradas')
    console.log('\n📋 Configurar en .env.local:')
    console.log('   NEXT_PUBLIC_SUPABASE_URL=tu_url_supabase')
    console.log('   SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key\n')
    process.exit(1)
  }

  console.log('✅ Variables de entorno configuradas\n')

  // Leer migraciones
  const migrations = [
    {
      name: '002_frontier_firm_schema.sql',
      file: join(process.cwd(), 'supabase/migrations/002_frontier_firm_schema.sql'),
    },
    {
      name: '003_frontier_firm_functions.sql',
      file: join(process.cwd(), 'supabase/migrations/003_frontier_firm_functions.sql'),
    },
    {
      name: '004_add_segmentation.sql',
      file: join(process.cwd(), 'supabase/migrations/004_add_segmentation.sql'),
    },
  ]

  console.log('📋 Migraciones a ejecutar:')
  migrations.forEach((m) => console.log(`   - ${m.name}`))
  console.log('\n⚠️  NOTA: Supabase REST API no permite ejecutar SQL arbitrario directamente.')
  console.log('📋 Ejecutar manualmente en Supabase Dashboard:\n')

  for (const migration of migrations) {
    try {
      const sql = readFileSync(migration.file, 'utf-8')
      console.log(`\n${'='.repeat(60)}`)
      console.log(`📦 ${migration.name}`)
      console.log('='.repeat(60))
      console.log('\n📋 Copiar y pegar en Supabase Dashboard → SQL Editor:\n')
      console.log(sql)
      console.log('\n')
    } catch (error: any) {
      console.error(`❌ Error leyendo ${migration.name}: ${error.message}`)
    }
  }

  console.log('\n' + '='.repeat(60))
  console.log('📋 INSTRUCCIONES:')
  console.log('='.repeat(60))
  console.log('\n1. Ir a: https://app.supabase.com')
  console.log('2. Tu Proyecto → SQL Editor')
  console.log('3. Click en "New query"')
  console.log('4. Copiar y pegar cada migración (una por una)')
  console.log('5. Click en "Run" o presionar Ctrl+Enter')
  console.log('6. Verificar que aparezca "Success"')
  console.log('\n✅ Después de ejecutar las 3 migraciones, el sistema estará operativo.\n')
}

main().catch((error) => {
  console.error('❌ Error fatal:', error)
  process.exit(1)
})












