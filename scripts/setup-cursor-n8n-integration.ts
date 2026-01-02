/**
 * Script para configurar integración completa Cursor + n8n
 * Ejecuta: tsx scripts/setup-cursor-n8n-integration.ts
 */

import { createN8NClient } from '../src/lib/n8n/client'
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

async function setupIntegration() {
  console.log('🚀 CONFIGURACIÓN INTEGRACIÓN CURSOR + n8n\n')
  console.log('='.repeat(60) + '\n')

  // 1. Verificar conexión con n8n
  console.log('1️⃣ Verificando conexión con n8n...\n')
  const n8nClient = createN8NClient()
  
  try {
    const testResult = await n8nClient.testConnection()
    
    if (testResult.connected) {
      console.log(`   ✅ n8n conectado: ${testResult.message}`)
      if (testResult.workflows !== undefined) {
        console.log(`   📋 Workflows encontrados: ${testResult.workflows}\n`)
      }
    } else {
      console.log(`   ❌ Error: ${testResult.message}\n`)
      console.log('   💡 Asegúrate de que n8n esté corriendo en:')
      console.log(`      ${process.env.N8N_API_URL || 'http://localhost:5678'}\n`)
      return
    }
  } catch (error: any) {
    console.log(`   ❌ Error conectando: ${error.message}\n`)
    console.log('   💡 Verifica que n8n esté corriendo y N8N_API_URL esté configurado\n')
    return
  }

  // 2. Verificar workflow JSON
  console.log('2️⃣ Verificando workflow JSON...\n')
  const workflowPath = resolve(process.cwd(), 'docs/n8n-workflows/cursor-supervisor-workflow.json')
  
  if (!existsSync(workflowPath)) {
    console.log(`   ❌ Workflow no encontrado en: ${workflowPath}\n`)
    return
  }

  try {
    const workflowJson = JSON.parse(readFileSync(workflowPath, 'utf-8'))
    console.log(`   ✅ Workflow encontrado: ${workflowJson.name}`)
    console.log(`   📋 Nodos: ${workflowJson.nodes?.length || 0}\n`)
  } catch (error: any) {
    console.log(`   ❌ Error leyendo workflow: ${error.message}\n`)
    return
  }

  // 3. Verificar endpoint de supervisión
  console.log('3️⃣ Verificando endpoint de supervisión...\n')
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const superviseUrl = `${appUrl}/api/cursor/supervise`
  
  try {
    const response = await fetch(`${appUrl}/api/cursor/supervise`, {
      method: 'GET',
    })
    
    if (response.ok) {
      console.log(`   ✅ Endpoint disponible: ${superviseUrl}`)
      const status = await response.json()
      console.log(`   📊 Estado: ${JSON.stringify(status, null, 2)}\n`)
    } else {
      console.log(`   ⚠️  Endpoint responde con status: ${response.status}\n`)
    }
  } catch (error: any) {
    console.log(`   ⚠️  No se pudo verificar endpoint (servidor puede no estar corriendo): ${error.message}\n`)
  }

  // 4. Verificar variables de entorno
  console.log('4️⃣ Verificando variables de entorno...\n')
  const requiredVars = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'OPENAI_API_KEY',
  ]
  
  const optionalVars = [
    'N8N_API_URL',
    'N8N_API_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
  ]

  let allRequired = true
  requiredVars.forEach(varName => {
    if (process.env[varName]) {
      console.log(`   ✅ ${varName}: Configurada`)
    } else {
      console.log(`   ❌ ${varName}: NO CONFIGURADA`)
      allRequired = false
    }
  })

  optionalVars.forEach(varName => {
    if (process.env[varName]) {
      console.log(`   ✅ ${varName}: Configurada`)
    } else {
      console.log(`   ⚠️  ${varName}: No configurada (opcional)`)
    }
  })
  console.log()

  // 5. Instrucciones de configuración
  console.log('='.repeat(60))
  console.log('📋 INSTRUCCIONES DE CONFIGURACIÓN\n')
  
  console.log('1. Importar Workflow en n8n:')
  console.log('   a. Abre n8n: http://localhost:5678')
  console.log('   b. Ve a Workflows > Import from File')
  console.log(`   c. Selecciona: ${workflowPath}`)
  console.log('   d. Revisa y ajusta la configuración')
  console.log('   e. Activa el workflow\n')

  console.log('2. Configurar Variables en n8n:')
  console.log('   a. En el workflow, configura las variables de entorno:')
  console.log(`      - NEXT_PUBLIC_SUPABASE_URL=${process.env.NEXT_PUBLIC_SUPABASE_URL || 'NO CONFIGURADA'}`)
  console.log(`      - NEXT_PUBLIC_SUPABASE_ANON_KEY=${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '***' : 'NO CONFIGURADA'}`)
  console.log(`      - OPENAI_API_KEY=${process.env.OPENAI_API_KEY ? '***' : 'NO CONFIGURADA'}`)
  console.log('   b. O configura en Settings > Environment Variables\n')

  console.log('3. Configurar Webhook en n8n:')
  console.log(`   a. El webhook debe apuntar a: ${superviseUrl}`)
  console.log('   b. Método: POST')
  console.log('   c. Formato: JSON\n')

  console.log('4. Probar Integración:')
  console.log('   a. Ejecuta: npm run test:supervisor')
  console.log('   b. O llama directamente:')
  console.log(`      curl -X POST ${superviseUrl} \\`)
  console.log('        -H "Content-Type: application/json" \\')
  console.log('        -d \'{"code": "export function Test() { return null }", "filePath": "test.tsx"}\'\n')

  console.log('5. Configurar MCP en Cursor:')
  console.log('   a. Ver: docs/MCP_CURSOR_CONFIG.md')
  console.log('   b. Configura el servidor MCP con el comando curl\n')

  if (!allRequired) {
    console.log('⚠️  ADVERTENCIA: Faltan variables de entorno requeridas\n')
  }

  console.log('='.repeat(60) + '\n')
  console.log('✅ Configuración completada. Sigue las instrucciones arriba.\n')
}

setupIntegration().catch((error) => {
  console.error('❌ Error en configuración:', error)
  process.exit(1)
})





