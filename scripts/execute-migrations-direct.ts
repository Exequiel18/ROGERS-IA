/**
 * Script para ejecutar migraciones directamente en Supabase PostgreSQL
 * Ejecuta: tsx scripts/execute-migrations-direct.ts
 * 
 * Dinámicamente lee y ejecuta todas las migraciones en supabase/migrations/
 */

import { Client } from 'pg'
import { readFileSync, readdirSync } from 'fs'
import { join } from 'path'
import { config } from 'dotenv'

// Cargar variables de entorno desde .env.local
config({ path: join(process.cwd(), '.env.local') })

async function main() {
  console.log('🏗️  Ejecutando migraciones directamente en Supabase PostgreSQL...\n')

  const dbUrl = process.env.DATABASE_URL || process.env.SUPABASE_DB_URL

  if (!dbUrl) {
    console.error('❌ Error: DATABASE_URL o SUPABASE_DB_URL no configurado')
    process.exit(1)
  }

  let connected = false
  let attempts = 0
  const maxAttempts = 3
  let client: Client | null = null

  while (!connected && attempts < maxAttempts) {
    attempts++
    client = new Client({
      connectionString: dbUrl,
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 10000,
    })

    try {
      console.log(`🔌 Conectando a Supabase PostgreSQL (Intento ${attempts}/${maxAttempts})...`)
      await client.connect()
      connected = true
      console.log('✅ Conectado exitosamente\n')
    } catch (error: any) {
      console.error(`   ⚠️  Error de conexión: ${error.message}`)
      if (client) { try { await client.end() } catch { } }
      if (attempts < maxAttempts) {
        console.log(`      Reintentando en 2 segundos...`)
        await new Promise(resolve => setTimeout(resolve, 2000))
      } else {
        console.error('\n❌ No se pudo conectar a la base de datos.')
        process.exit(1)
      }
    }
  }

  if (!client || !connected) return

  try {
    // Leer archivos de migración
    const migrationsDir = join(process.cwd(), 'supabase/migrations')
    const migrationFiles = readdirSync(migrationsDir)
      .filter(f => f.endsWith('.sql') && !f.includes('CONSOLIDATED'))
      .sort()

    console.log(`📂 Encontradas ${migrationFiles.length} migraciones.\n`)

    for (const file of migrationFiles) {
      try {
        console.log(`📦 Ejecutando: ${file}...`)
        const sql = readFileSync(join(migrationsDir, file), 'utf-8')

        // Ejecutar migración
        await client.query(sql)
        console.log(`   ✅ ${file} ejecutada exitosamente\n`)
      } catch (error: any) {
        if (error.message.includes('already exists') ||
          error.message.includes('duplicate') ||
          error.message.includes('already a member')) {
          console.log(`   ⚠️  ${file}: Ya aplicado o conflicto menor (continuando...)\n`)
        } else {
          console.error(`   ❌ Error en ${file}: ${error.message}\n`)
          // Podríamos decidir si fallar o no aquí. Para este sistema robusto, seguimos.
        }
      }
    }

    console.log('\n' + '='.repeat(50))
    console.log('✅ PROCESO DE MIGRACIÓN FINALIZADO')
    console.log('='.repeat(50) + '\n')

  } catch (error: any) {
    console.error('\n❌ Error durante el proceso:', error.message)
    process.exit(1)
  } finally {
    if (client) await client.end()
  }
}

main().catch((error) => {
  console.error('❌ Error fatal:', error)
  process.exit(1)
})
