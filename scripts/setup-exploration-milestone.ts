/**
 * Script: Configurar Hito de Exploración en Mercado Pago
 * Ejecuta: tsx scripts/setup-exploration-milestone.ts
 * 
 * Crea el producto "Hito de Exploración" en Mercado Pago
 * Precio: $800 USD
 */

import { createMercadoPagoClient } from '@/lib/mercadopago/client'

async function setupExplorationMilestone() {
  console.log('🚀 Configurando Hito de Exploración en Mercado Pago...\n')

  try {
    const mpClient = createMercadoPagoClient()

    // Crear preferencia de pago para Hito de Exploración
    const preference = await mpClient.createPreference({
      items: [
        {
          title: 'Hito de Exploración - Rogers IA',
          description: 'Instalación de Agente de Ventas IA (72h). Tu tienda vende sola 24/7.',
          quantity: 1,
          unit_price: 800,
          currency_id: 'USD',
        },
      ],
      back_urls: {
        success: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=success&type=exploration`,
        failure: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=failure`,
        pending: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=pending`,
      },
      metadata: {
        product_type: 'exploration_milestone',
        setup_fee: true,
        description: 'Hito de Exploración - Setup inicial',
      },
    })

    console.log('✅ Hito de Exploración configurado exitosamente\n')
    console.log('📋 Detalles:')
    console.log(`   Producto: Hito de Exploración - Rogers IA`)
    console.log(`   Precio: $800 USD`)
    console.log(`   Preference ID: ${preference.id}`)
    console.log(`   Link de pago: ${preference.init_point || preference.sandbox_init_point}\n`)

    console.log('💡 Próximos pasos:')
    console.log('   1. Guardar Preference ID en base de datos')
    console.log('   2. Usar este link para ofertas a clientes')
    console.log('   3. Configurar webhook para recibir confirmaciones\n')

    return {
      success: true,
      preferenceId: preference.id,
      paymentLink: preference.init_point || preference.sandbox_init_point,
    }
  } catch (error: any) {
    console.error('❌ Error configurando Hito de Exploración:', error.message)
    console.log('\n💡 Verificar:')
    console.log('   - MERCADOPAGO_ACCESS_TOKEN configurado')
    console.log('   - Credenciales de producción activas')
    console.log('   - Permisos de API correctos\n')
    throw error
  }
}

setupExplorationMilestone()
  .then((result) => {
    if (result.success) {
      console.log('✅ Configuración completada exitosamente\n')
    }
  })
  .catch((error) => {
    console.error('❌ Error fatal:', error)
    process.exit(1)
  })












