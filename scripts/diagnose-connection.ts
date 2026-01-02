/**
 * Script de diagnóstico de conexiones
 * Ejecuta: tsx scripts/diagnose-connection.ts
 * 
 * Diagnostica problemas de conexión con servicios externos
 */

import { diagnoseSupabaseConnection, diagnoseConnectionError } from '../src/lib/utils/connection-handler'
import { checkMultipleConnectivity } from '../src/lib/utils/retry'
import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'

// Cargar variables de entorno manualmente si .env.local existe
const envPath = resolve(process.cwd(), '.env.local')
if (existsSync(envPath)) {
  const envFile = readFileSync(envPath, 'utf-8')
  envFile.split('\n').forEach((line) => {
    const match = line.match(/^([^#=]+)=(.*)$/)
    if (match) {
      const key = match[1].trim()
      const value = match[2].trim().replace(/^["']|["']$/g, '')
      if (!process.env[key]) {
        process.env[key] = value
      }
    }
  })
}

async function main() {
  console.log('🔍 DIAGNÓSTICO DE CONEXIONES - ROGERS IA\n')
  console.log('='.repeat(60) + '\n')

  // 1. Verificar variables de entorno
  console.log('📋 1. Verificando variables de entorno...\n')

  const requiredVars = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  ]

  const optionalVars = [
    'DATABASE_URL',
    'SUPABASE_DB_URL',
    'N8N_API_URL',
    'N8N_API_KEY',
  ]

  let envOk = true

  for (const varName of requiredVars) {
    const value = process.env[varName]
    if (!value) {
      console.log(`   ❌ ${varName}: NO CONFIGURADO`)
      envOk = false
    } else {
      const masked = varName.includes('KEY') || varName.includes('PASSWORD')
        ? value.substring(0, 10) + '...'
        : value
      console.log(`   ✅ ${varName}: ${masked}`)
    }
  }

  console.log('\n   Variables opcionales:')
  for (const varName of optionalVars) {
    const value = process.env[varName]
    if (value) {
      const masked = varName.includes('KEY') || varName.includes('PASSWORD') || varName.includes('URL')
        ? value.substring(0, 20) + '...'
        : value
      console.log(`   ✅ ${varName}: ${masked}`)
    } else {
      console.log(`   ⚠️  ${varName}: No configurado (opcional)`)
    }
  }

  if (!envOk) {
    console.log('\n❌ Variables de entorno requeridas faltantes.')
    console.log('   Crear archivo .env.local con las variables necesarias.')
    console.log('   Ver env.example para referencia.\n')
    process.exit(1)
  }

  console.log('\n' + '='.repeat(60) + '\n')

  // 2. Diagnosticar Supabase
  console.log('🔌 2. Diagnosticando conexión a Supabase...\n')

  try {
    const supabaseDiagnostic = await diagnoseSupabaseConnection()

    if (supabaseDiagnostic.connected) {
      console.log(`   ✅ Supabase: CONECTADO`)
      if (supabaseDiagnostic.latency) {
        console.log(`   ⏱️  Latencia: ${supabaseDiagnostic.latency}ms`)
      }
    } else {
      console.log(`   ❌ Supabase: NO CONECTADO`)
      if (supabaseDiagnostic.error) {
        console.log(`   📝 Error: ${supabaseDiagnostic.error}`)
      }
      console.log('\n   💡 Sugerencias:')
      supabaseDiagnostic.suggestions.forEach((s) => {
        console.log(`      • ${s}`)
      })
    }
  } catch (error: any) {
    console.log(`   ❌ Error: ${error.message}`)
    const diagnostic = diagnoseConnectionError(error)
    console.log('\n   💡 Sugerencias:')
    diagnostic.suggestions.forEach((s) => {
      console.log(`      • ${s}`)
    })
  }

  console.log('\n' + '='.repeat(60) + '\n')

  // 3. Verificar otros servicios
  console.log('🌐 3. Verificando otros servicios...\n')

  const endpoints: Array<{ name: string; url: string }> = []

  if (process.env.N8N_API_URL) {
    endpoints.push({
      name: 'n8n',
      url: process.env.N8N_API_URL,
    })
  }

  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    endpoints.push({
      name: 'Supabase API',
      url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    })
  }

  if (endpoints.length > 0) {
    try {
      const results = await checkMultipleConnectivity(endpoints, 10000)

      for (const [name, result] of Object.entries(results)) {
        if (result.connected) {
          console.log(`   ✅ ${name}: CONECTADO`)
          if (result.latency) {
            console.log(`      ⏱️  Latencia: ${result.latency}ms`)
          }
        } else {
          console.log(`   ❌ ${name}: NO CONECTADO`)
          if (result.error) {
            console.log(`      📝 Error: ${result.error}`)
          }
          const diagnostic = diagnoseConnectionError(new Error(result.error || ''))
          console.log('      💡 Sugerencias:')
          diagnostic.suggestions.slice(0, 3).forEach((s) => {
            console.log(`         • ${s}`)
          })
        }
      }
    } catch (error: any) {
      console.log(`   ⚠️  Error verificando servicios: ${error.message}`)
    }
  } else {
    console.log('   ℹ️  No hay servicios adicionales configurados')
  }

  console.log('\n' + '='.repeat(60) + '\n')

  // 4. Resumen y recomendaciones
  console.log('📊 RESUMEN\n')

  console.log('✅ Si todas las conexiones están OK:')
  console.log('   • El sistema debería funcionar correctamente')
  console.log('   • Si aún hay errores, revisar logs específicos\n')

  console.log('❌ Si hay conexiones fallidas:')
  console.log('   1. Seguir las sugerencias mostradas arriba')
  console.log('   2. Verificar firewall/proxy/VPN')
  console.log('   3. Probar desde otra red')
  console.log('   4. Contactar soporte si persiste\n')

  console.log('🔗 Endpoint de diagnóstico:')
  console.log('   GET /api/healthcheck/connection\n')

  console.log('='.repeat(60) + '\n')
}

main().catch((error) => {
  console.error('❌ Error fatal:', error)
  process.exit(1)
})

