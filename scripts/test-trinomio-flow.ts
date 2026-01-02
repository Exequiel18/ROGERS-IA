/**
 * Script de Prueba: Flujo del Trinomio Digital
 * Ejecuta: tsx scripts/test-trinomio-flow.ts
 */

async function testTrinomioFlow() {
  console.log('🧪 Probando Flujo del Trinomio Digital...\n')

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  // 1. Probar MCP Server
  console.log('1. Probando MCP Server de Mercado Pago...\n')
  try {
    const mcpResponse = await fetch(`${baseUrl}/api/mcp/mercadopago`, {
      method: 'GET',
    })
    const mcpData = await mcpResponse.json()
    console.log('✅ MCP Server:', mcpData.server)
    console.log('   Herramientas disponibles:', mcpData.tools?.length || 0)
  } catch (error: any) {
    console.log('❌ Error probando MCP Server:', error.message)
  }

  // 2. Probar creación de link de pago (lenguaje natural)
  console.log('\n2. Probando creación de link de pago (lenguaje natural)...\n')
  try {
    const paymentResponse = await fetch(`${baseUrl}/api/mcp/mercadopago`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        naturalLanguage: 'crear link de pago de $800 USD para Exploration Milestone',
        parameters: {
          metadata: {
            test: true,
            flow_type: 'trinomio_digital',
          },
        },
      }),
    })
    const paymentData = await paymentResponse.json()
    if (paymentData.success) {
      console.log('✅ Link de pago creado:', paymentData.result?.payment_link?.substring(0, 50) + '...')
    } else {
      console.log('❌ Error:', paymentData.error)
    }
  } catch (error: any) {
    console.log('❌ Error creando link de pago:', error.message)
  }

  // 3. Probar webhook de Instagram
  console.log('\n3. Probando webhook de Instagram...\n')
  try {
    const instagramResponse = await fetch(`${baseUrl}/api/instagram/webhook`, {
      method: 'GET',
    })
    const instagramData = await instagramResponse.json()
    console.log('✅ Webhook de Instagram:', instagramData.status)
  } catch (error: any) {
    console.log('❌ Error probando webhook de Instagram:', error.message)
  }

  // 4. Probar dashboard de ROI
  console.log('\n4. Probando dashboard de ROI...\n')
  try {
    const dashboardResponse = await fetch(`${baseUrl}/api/dashboard/realtime`)
    const dashboardData = await dashboardResponse.json()
    if (dashboardData.success) {
      console.log('✅ Dashboard de ROI:', 'Operativo')
      console.log('   Revenue:', dashboardData.metrics?.roi?.revenue || 0)
      console.log('   ROI:', dashboardData.metrics?.roi?.roi?.toFixed(1) || 0, '%')
    } else {
      console.log('❌ Error:', dashboardData.error)
    }
  } catch (error: any) {
    console.log('❌ Error probando dashboard:', error.message)
  }

  console.log('\n' + '='.repeat(60))
  console.log('✅ Pruebas completadas')
  console.log('='.repeat(60) + '\n')
}

testTrinomioFlow().catch(console.error)












