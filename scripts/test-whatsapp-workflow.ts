/**
 * Script para probar el workflow de WhatsApp
 * Simula un mensaje de WhatsApp y verifica que el workflow funcione
 */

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

async function testWorkflow() {
  console.log('🧪 PRUEBA DEL WORKFLOW DE WHATSAPP\n')
  console.log('='.repeat(60) + '\n')

  const n8nWebhookUrl = process.env.N8N_MCP_ENDPOINT?.replace('/mcp-server/http', '') || 
                        process.env.N8N_API_URL?.replace('/api/v1', '') || 
                        'https://exequiel999.app.n8n.cloud'
  
  const webhookPath = `${n8nWebhookUrl}/webhook/whatsapp-message`

  console.log('📋 Información del Test\n')
  console.log(`   Webhook URL: ${webhookPath}`)
  console.log(`   Método: POST`)
  console.log()

  // Payload de prueba
  const testPayload = {
    entry: [{
      changes: [{
        value: {
          messages: [{
            from: '5491123456789',
            id: `test_${Date.now()}`,
            text: {
              body: 'Hola, quiero información sobre precios'
            },
            type: 'text',
            timestamp: Math.floor(Date.now() / 1000).toString()
          }]
        }
      }]
    }]
  }

  console.log('📤 Enviando mensaje de prueba...\n')
  console.log('   Payload:')
  console.log(JSON.stringify(testPayload, null, 2))
  console.log()

  try {
    const response = await fetch(webhookPath, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testPayload),
    })

    const responseData = await response.json()

    console.log('📥 Respuesta del Workflow:\n')
    console.log(`   Status: ${response.status} ${response.statusText}`)
    console.log(`   Response:`)
    console.log(JSON.stringify(responseData, null, 2))
    console.log()

    if (response.ok && responseData.success) {
      console.log('✅ Workflow ejecutado exitosamente\n')
      console.log('📊 Resultados:')
      console.log(`   • Mensaje procesado: ${responseData.messageProcessed ? '✅' : '❌'}`)
      console.log(`   • Respuesta enviada: ${responseData.responseSent ? '✅' : '❌'}`)
      console.log(`   • Link de pago generado: ${responseData.paymentLinkGenerated ? '✅' : '❌'}`)
    } else {
      console.log('⚠️  Workflow ejecutado con advertencias\n')
      if (responseData.error) {
        console.log(`   Error: ${responseData.error}`)
      }
    }
  } catch (error: any) {
    console.log('❌ Error ejecutando workflow:\n')
    console.log(`   ${error.message}\n`)
    console.log('💡 Posibles causas:')
    console.log('   1. El workflow no está activo en n8n')
    console.log('   2. El webhook no está configurado correctamente')
    console.log('   3. n8n no está accesible')
    console.log('   4. Variables de entorno no configuradas')
  }

  console.log()
  console.log('='.repeat(60))
  console.log('📝 Próximos pasos:\n')
  console.log('   1. Verifica la ejecución en n8n:')
  console.log(`      ${n8nWebhookUrl.replace('/mcp-server/http', '')}/executions`)
  console.log('   2. Revisa cada nodo para ver los datos')
  console.log('   3. Verifica que se envió respuesta por WhatsApp')
  console.log('   4. Revisa agent_logs en Supabase')
  console.log('='.repeat(60) + '\n')
}

testWorkflow().catch((error) => {
  console.error('❌ Error fatal:', error)
  process.exit(1)
})





