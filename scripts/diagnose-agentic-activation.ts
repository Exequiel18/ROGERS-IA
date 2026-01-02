/**
 * Script de diagnóstico para activación de agentes
 * Identifica problemas específicos antes de activar
 */

import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'

// Cargar variables de entorno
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

async function diagnose() {
  console.log('🔍 DIAGNÓSTICO DE ACTIVACIÓN DE AGENTES\n')
  console.log('='.repeat(60) + '\n')

  const issues: string[] = []
  const warnings: string[] = []

  // 1. Verificar variables de entorno
  console.log('1. Verificando variables de entorno...\n')
  const requiredEnvVars = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
  ]
  const optionalEnvVars = [
    'OPENAI_API_KEY',
    'MERCADOPAGO_ACCESS_TOKEN',
    'WHATSAPP_ACCESS_TOKEN',
    'N8N_API_URL',
  ]

  requiredEnvVars.forEach((varName) => {
    if (!process.env[varName]) {
      issues.push(`❌ Variable requerida faltante: ${varName}`)
      console.log(`   ❌ ${varName}: NO CONFIGURADA`)
    } else {
      console.log(`   ✅ ${varName}: Configurada`)
    }
  })

  optionalEnvVars.forEach((varName) => {
    if (!process.env[varName]) {
      warnings.push(`⚠️  Variable opcional faltante: ${varName}`)
      console.log(`   ⚠️  ${varName}: No configurada (opcional)`)
    } else {
      console.log(`   ✅ ${varName}: Configurada`)
    }
  })
  console.log()

  // Crear cliente Supabase directo (sin Next.js cookies)
  function createClient() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseKey) {
      throw new Error(
        'Variables de entorno de Supabase faltantes. ' +
        'Verificar NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY (o NEXT_PUBLIC_SUPABASE_ANON_KEY) en .env.local'
      )
    }

    return createSupabaseClient(supabaseUrl, supabaseKey)
  }

  // 2. Verificar conexión a Supabase
  console.log('2. Verificando conexión a Supabase...\n')
  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('users').select('id').limit(1)

    if (error) {
      issues.push(`❌ Error conectando a Supabase: ${error.message}`)
      console.log(`   ❌ Error: ${error.message}\n`)
    } else {
      console.log('   ✅ Supabase conectado correctamente\n')
    }
  } catch (error: any) {
    issues.push(`❌ Error fatal conectando a Supabase: ${error.message}`)
    console.log(`   ❌ Error fatal: ${error.message}\n`)
  }

  // 3. Verificar tablas requeridas
  console.log('3. Verificando tablas requeridas...\n')
  try {
    const supabase = createClient()
    const tables = ['users', 'knowledge_base', 'agent_logs', 'clients']

    for (const table of tables) {
      const { error } = await supabase.from(table).select('id').limit(1)
      if (error) {
        issues.push(`❌ Tabla ${table} no accesible: ${error.message}`)
        console.log(`   ❌ ${table}: ${error.message}`)
      } else {
        console.log(`   ✅ ${table}: Accesible`)
      }
    }
    console.log()
  } catch (error: any) {
    issues.push(`❌ Error verificando tablas: ${error.message}`)
    console.log(`   ❌ Error: ${error.message}\n`)
  }

  // 4. Verificar imports de módulos
  console.log('4. Verificando módulos de agentes...\n')
  const modules = [
    { name: 'Context Engine', path: '@/lib/ai/context-engine' },
    { name: 'Orquestador', path: '@/lib/agents/orchestrator' },
    { name: 'WhatsApp Operator', path: '@/lib/agents/actions/whatsapp-operator' },
    { name: 'Compliance Actions', path: '@/lib/agents/actions/compliance-actions' },
    { name: 'Marketing Authority', path: '@/lib/agents/config/marketing-authority' },
    { name: 'Treasurer Actions', path: '@/lib/agents/actions/treasurer-actions' },
    { name: 'N8N Orchestrator', path: '@/lib/integrations/n8n/orchestrator' },
  ]

  for (const module of modules) {
    try {
      // Intentar importar dinámicamente
      const modulePath = module.path.replace('@/', '../src/')
      await import(modulePath)
      console.log(`   ✅ ${module.name}: Disponible`)
    } catch (error: any) {
      issues.push(`❌ Módulo ${module.name} no disponible: ${error.message}`)
      console.log(`   ❌ ${module.name}: ${error.message}`)
    }
  }
  console.log()

  // Resumen
  console.log('='.repeat(60))
  if (issues.length === 0 && warnings.length === 0) {
    console.log('✅ DIAGNÓSTICO COMPLETO - TODO OK\n')
    console.log('🚀 Puedes activar los agentes con:')
    console.log('   npm run activate:orchestrator')
    console.log('   O POST http://localhost:3000/api/agentic/activate\n')
  } else {
    if (issues.length > 0) {
      console.log('❌ PROBLEMAS CRÍTICOS ENCONTRADOS:\n')
      issues.forEach((issue) => console.log(`   ${issue}`))
      console.log()
    }
    if (warnings.length > 0) {
      console.log('⚠️  ADVERTENCIAS:\n')
      warnings.forEach((warning) => console.log(`   ${warning}`))
      console.log()
    }
    console.log('💡 SOLUCIONES SUGERIDAS:')
    console.log('   1. Verifica que todas las variables de entorno estén en .env.local')
    console.log('   2. Ejecuta las migraciones de Supabase si faltan tablas')
    console.log('   3. Verifica que el servidor de desarrollo esté corriendo')
    console.log('   4. Revisa los logs para más detalles\n')
  }
  console.log('='.repeat(60) + '\n')
}

diagnose().catch((error) => {
  console.error('❌ Error fatal en diagnóstico:', error)
  process.exit(1)
})

