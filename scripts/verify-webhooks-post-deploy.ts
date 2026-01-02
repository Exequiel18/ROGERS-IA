/**
 * Script de Verificación Post-Deploy
 * Verifica que todos los webhooks estén públicos y funcionando
 */

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || process.argv[2]

if (!APP_URL) {
  console.error('❌ Error: NEXT_PUBLIC_APP_URL no configurado')
  console.error('💡 Uso: tsx scripts/verify-webhooks-post-deploy.ts <URL>')
  console.error('   Ejemplo: tsx scripts/verify-webhooks-post-deploy.ts https://rogers-ia.vercel.app')
  process.exit(1)
}

interface WebhookCheck {
  name: string
  url: string
  method: 'GET' | 'POST'
  expectedStatus: number
  success: boolean
  error?: string
  responseTime?: number
}

async function checkWebhook(check: WebhookCheck): Promise<WebhookCheck> {
  const startTime = Date.now()
  
  try {
    const options: RequestInit = {
      method: check.method,
      headers: {
        'Content-Type': 'application/json',
      },
    }

    // Agregar body para POST
    if (check.method === 'POST') {
      options.body = JSON.stringify({ test: true })
    }

    // Agregar query params para GET (WhatsApp verification)
    let url = check.url
    if (check.method === 'GET' && check.name === 'WhatsApp') {
      url += '?hub.mode=subscribe&hub.verify_token=test&hub.challenge=test'
    }

    const response = await fetch(url, options)
    const responseTime = Date.now() - startTime

    const success = response.status === check.expectedStatus

    return {
      ...check,
      success,
      responseTime,
      error: success ? undefined : `Status ${response.status} (esperado ${check.expectedStatus})`,
    }
  } catch (error: any) {
    return {
      ...check,
      success: false,
      error: error.message,
      responseTime: Date.now() - startTime,
    }
  }
}

async function main() {
  console.log('🔍 VERIFICACIÓN DE WEBHOOKS POST-DEPLOY')
  console.log('='.repeat(60))
  console.log(`URL Base: ${APP_URL}\n`)

  const webhooks: WebhookCheck[] = [
    {
      name: 'WhatsApp',
      url: `${APP_URL}/api/webhooks/whatsapp`,
      method: 'GET',
      expectedStatus: 200,
      success: false,
    },
    {
      name: 'Mercado Pago',
      url: `${APP_URL}/api/webhooks/mercadopago`,
      method: 'POST',
      expectedStatus: 200,
      success: false,
    },
    {
      name: 'n8n',
      url: `${APP_URL}/api/webhooks/n8n`,
      method: 'POST',
      expectedStatus: 200,
      success: false,
    },
    {
      name: 'Health Check',
      url: `${APP_URL}/api/healthcheck`,
      method: 'GET',
      expectedStatus: 200,
      success: false,
    },
  ]

  console.log('Verificando webhooks...\n')

  const results = await Promise.all(webhooks.map(checkWebhook))

  // Mostrar resultados
  results.forEach((result) => {
    const emoji = result.success ? '✅' : '❌'
    const status = result.success ? 'OK' : 'ERROR'
    const time = result.responseTime ? `${result.responseTime}ms` : 'N/A'
    
    console.log(`${emoji} ${result.name}: ${status} (${time})`)
    if (result.error) {
      console.log(`   Error: ${result.error}`)
    }
    console.log(`   URL: ${result.url}`)
    console.log()
  })

  // Resumen
  const successCount = results.filter((r) => r.success).length
  const totalCount = results.length

  console.log('='.repeat(60))
  console.log(`📊 RESUMEN: ${successCount}/${totalCount} webhooks funcionando\n`)

  if (successCount === totalCount) {
    console.log('✅ Todos los webhooks están públicos y funcionando')
    console.log('🎯 Próximo paso: Configurar webhooks en Mercado Pago y Meta Dashboard')
  } else {
    console.log('⚠️ Algunos webhooks tienen problemas')
    console.log('💡 Verificar:')
    console.log('   1. Que el deploy en Vercel sea exitoso')
    console.log('   2. Que NEXT_PUBLIC_APP_URL esté configurado correctamente')
    console.log('   3. Que los endpoints existan en el código')
    process.exit(1)
  }
}

main().catch((error) => {
  console.error('❌ Error fatal:', error)
  process.exit(1)
})






