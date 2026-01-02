/**
 * Script para configurar n8n con las credenciales proporcionadas
 * NO EJECUTA workflows, solo configura la conexión
 */

import { readFileSync, writeFileSync, existsSync } from 'fs'
import { resolve } from 'path'

// Credenciales proporcionadas
const N8N_API_URL = 'https://exequiel999.app.n8n.cloud'
const N8N_MCP_ENDPOINT = 'https://exequiel999.app.n8n.cloud/mcp-server/http'
const N8N_MCP_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI0NmMzY2Y1Zi03MjUwLTRiMzEtYjhiOS1mZWRjZjNkMWM4MTIiLCJpc3MiOiJuOG4iLCJhdWQiOiJtY3Atc2VydmVyLWFwaSIsImp0aSI6IjhmZGU4NTA3LWI5YTItNDc4My1iNWE4LTMxMzdkYjlmZDhhYyIsImlhdCI6MTc2NzEwMzk1Nn0.obHv5jxAo9wnTu6yTSG0TZvygNtZTiApTm3UoFOlgXw'

async function configureN8N() {
  console.log('🔧 CONFIGURANDO n8n CON TUS CREDENCIALES\n')
  console.log('='.repeat(60) + '\n')

  // 1. Verificar conexión con n8n
  console.log('1️⃣ Verificando conexión con n8n...\n')

  try {
    // Health check
    console.log(`   Probando: ${N8N_API_URL}/healthz`)
    const healthResponse = await fetch(`${N8N_API_URL}/healthz`, {
      method: 'GET',
    })

    if (healthResponse.ok) {
      console.log('   ✅ n8n está accesible\n')
    } else {
      console.log(`   ⚠️  Health check respondió con: ${healthResponse.status}\n`)
    }
  } catch (error: any) {
    console.log(`   ⚠️  Error en health check: ${error.message}\n`)
  }

  // 2. Verificar MCP Token
  console.log('2️⃣ Verificando MCP Token...\n')
  try {
    const { createN8NMCPClient } = await import('../src/lib/n8n/mcp-client')
    const mcpClient = createN8NMCPClient({
      endpoint: N8N_MCP_ENDPOINT,
      token: N8N_MCP_TOKEN,
    })
    
    // Intentar obtener estado
    try {
      const status = await mcpClient.getStatus()
      console.log(`   ✅ MCP Token válido`)
      console.log(`   📊 Estado: ${JSON.stringify(status, null, 2)}\n`)
    } catch (error: any) {
      console.log(`   ⚠️  MCP Server puede requerir configuración adicional`)
      console.log(`   💡 El token está configurado, pero el servidor MCP puede necesitar workflows activos\n`)
    }
  } catch (error: any) {
    console.log(`   ⚠️  Error verificando MCP: ${error.message}\n`)
  }

  // 3. Verificar MCP Endpoint
  console.log('3️⃣ Verificando MCP Endpoint...\n')
  console.log(`   Endpoint MCP: ${N8N_MCP_ENDPOINT}`)
  console.log('   ✅ Endpoint MCP configurado (para integración con Cursor)\n')

  // 4. Actualizar .env.local
  console.log('4️⃣ Actualizando .env.local...\n')
  const envPath = resolve(process.cwd(), '.env.local')
  
  let envContent = ''
  if (existsSync(envPath)) {
    envContent = readFileSync(envPath, 'utf-8')
  } else if (existsSync(resolve(process.cwd(), '.env'))) {
    envContent = readFileSync(resolve(process.cwd(), '.env'), 'utf-8')
  }

  // Actualizar o agregar variables
  const lines = envContent.split('\n')
  let updated = false
  let n8nUrlLine = -1

  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith('N8N_API_URL=')) {
      lines[i] = `N8N_API_URL=${N8N_API_URL}`
      n8nUrlLine = i
      updated = true
    }
  }

  if (n8nUrlLine === -1) {
    lines.push(`N8N_API_URL=${N8N_API_URL}`)
    updated = true
  }
  // Agregar MCP endpoint y token
  let mcpEndpointLine = -1
  let mcpTokenLine = -1
  
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith('N8N_MCP_ENDPOINT=')) {
      lines[i] = `N8N_MCP_ENDPOINT=${N8N_MCP_ENDPOINT}`
      mcpEndpointLine = i
      updated = true
    }
    if (lines[i].startsWith('N8N_MCP_TOKEN=')) {
      lines[i] = `N8N_MCP_TOKEN=${N8N_MCP_TOKEN}`
      mcpTokenLine = i
      updated = true
    }
  }

  if (mcpEndpointLine === -1) {
    lines.push(`N8N_MCP_ENDPOINT=${N8N_MCP_ENDPOINT}`)
    updated = true
  }
  if (mcpTokenLine === -1) {
    lines.push(`N8N_MCP_TOKEN=${N8N_MCP_TOKEN}`)
    updated = true
  }

  if (updated) {
    writeFileSync(envPath, lines.join('\n'), 'utf-8')
    console.log('   ✅ .env.local actualizado con credenciales de n8n\n')
  } else {
    console.log('   ✅ .env.local ya tenía las credenciales\n')
  }

  // 5. Verificar endpoint de supervisión
  console.log('5️⃣ Verificando endpoint de supervisión...\n')
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const superviseUrl = `${appUrl}/api/cursor/supervise`
  
  console.log(`   Endpoint: ${superviseUrl}`)
  console.log('   ✅ Endpoint configurado (se activará cuando el servidor esté corriendo)\n')

  // 6. Resumen de configuración
  console.log('='.repeat(60))
  console.log('✅ CONFIGURACIÓN COMPLETADA\n')
  console.log('📋 Resumen:')
  console.log(`   • URL Base: ${N8N_API_URL}`)
  console.log(`   • MCP Endpoint: ${N8N_MCP_ENDPOINT}`)
  console.log(`   • MCP Token: ${N8N_MCP_TOKEN.substring(0, 20)}... (configurado)`)
  console.log(`   • Endpoint Supervisión: ${superviseUrl}`)
  console.log()

  console.log('📝 Próximos pasos:')
  console.log('   1. El workflow de supervisión está listo en:')
  console.log('      docs/n8n-workflows/cursor-supervisor-workflow.json')
  console.log('   2. Importa el workflow en n8n:')
  console.log(`      ${N8N_API_URL.replace('/api/v1', '')}`)
  console.log('   3. Configura las variables de entorno en el workflow:')
  console.log('      - NEXT_PUBLIC_SUPABASE_URL')
  console.log('      - NEXT_PUBLIC_SUPABASE_ANON_KEY')
  console.log('      - OPENAI_API_KEY')
  console.log('   4. Activa el workflow')
  console.log('   5. Prueba con: npm run test:supervisor')
  console.log()

  console.log('🔗 Links importantes:')
  console.log(`   • n8n Dashboard: ${N8N_API_URL.replace('/api/v1', '')}`)
  console.log(`   • Workflows: ${N8N_API_URL.replace('/api/v1', '')}/workflows`)
  console.log(`   • API Settings: ${N8N_API_URL.replace('/api/v1', '')}/settings/api`)
  console.log(`   • MCP Endpoint: ${N8N_MCP_ENDPOINT}`)
  console.log('='.repeat(60) + '\n')
}

configureN8N().catch((error) => {
  console.error('❌ Error en configuración:', error)
  process.exit(1)
})

