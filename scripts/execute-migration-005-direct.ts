/**
 * Script para ejecutar SOLAMENTE la Migración 005 (Expansión Autónoma)
 * Ejecuta: npx tsx scripts/execute-migration-005-direct.ts
 */

import { Client } from 'pg'
import { readFileSync } from 'fs'
import { join, resolve } from 'path'

// Cargar variables de entorno desde .env.local manualmente
try {
  const envContent = readFileSync(resolve(process.cwd(), '.env.local'), 'utf-8')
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
  console.log('🏗️  Ejecutando Migración 005 (Expansión Autónoma)...\n')

  const dbUrl = process.env.DATABASE_URL || process.env.SUPABASE_DB_URL

  if (!dbUrl) {
    console.error('❌ Error: DATABASE_URL o SUPABASE_DB_URL no configurado')
    process.exit(1)
  }

  const client = new Client({
    connectionString: dbUrl,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 30000,
  })

  try {
    console.log('🔌 Conectando a Supabase PostgreSQL...')
    await client.connect()
    console.log('✅ Conectado exitosamente\n')

    const migrationFile = join(process.cwd(), 'supabase/migrations/005_expansion_autonoma.sql')
    console.log(`📦 Leyendo archivo: ${migrationFile}`)
    
    const sql = readFileSync(migrationFile, 'utf-8')

    console.log('🚀 Ejecutando SQL...')
    await client.query(sql)

    console.log('\n✅ MIGRACIÓN 005 EJECUTADA EXITOSAMENTE')
    console.log('   Tablas, triggers y funciones han sido creados.')

  } catch (error: any) {
    console.error('\n❌ Error ejecutando migración:', error.message)
    if (error.message.includes('already exists')) {
      console.log('   ⚠️  Nota: Algunos objetos ya existían, esto es normal si se ejecutó parcialmente antes.')
    }
    process.exit(1)
  } finally {
    await client.end()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
