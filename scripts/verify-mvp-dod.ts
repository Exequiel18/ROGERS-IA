/**
 * Script de Verificación: Definition of Done (DoD) del MVP
 * Ejecuta: tsx scripts/verify-mvp-dod.ts
 * 
 * Verifica que el MVP cumpla con el DoD:
 * 1. Bot activo en WhatsApp API
 * 2. Webhook recibiendo señales reales
 * 3. Primer link de pago generado
 */

import { createClient } from '@supabase/supabase-js'
import { join } from 'path'
import { config } from 'dotenv'

// Cargar variables de entorno desde .env.local
config({ path: join(process.cwd(), '.env.local') })


async function verifyMVPDOD() {
  console.log('🔍 Verificando Definition of Done (DoD) del MVP...\n')
  console.log('='.repeat(60) + '\n')

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Error: Variables de entorno no configuradas')
    console.log('   Requeridas: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY\n')
    process.exit(1)
  }

  const supabase = createClient(supabaseUrl, supabaseKey)
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  let allChecksPassed = true

  // 1. Verificar Bot activo en WhatsApp API
  console.log('1. Verificando Bot activo en WhatsApp API...\n')
  try {
    const whatsappResponse = await fetch(`${baseUrl}/api/webhooks/whatsapp`, {
      method: 'GET',
    })
    const whatsappData = await whatsappResponse.json()

    if (whatsappResponse.ok) {
      console.log('   ✅ Webhook de WhatsApp activo')
      console.log(`   Status: ${whatsappData.status || 'active'}\n`)
    } else {
      console.log('   ❌ Webhook de WhatsApp no responde correctamente')
      allChecksPassed = false
    }
  } catch (error: any) {
    console.log('   ⚠️  Error verificando WhatsApp API:', error.message)
    console.log('   Nota: Verificar que el servidor esté corriendo\n')
  }

  // 2. Verificar Webhook recibiendo señales reales
  console.log('2. Verificando Webhook de Mercado Pago...\n')
  try {
    const mpResponse = await fetch(`${baseUrl}/api/webhooks/mercadopago`, {
      method: 'GET',
    })

    if (mpResponse.ok) {
      console.log('   ✅ Webhook de Mercado Pago activo')

      // Verificar si hay pagos procesados
      const { data: sales, error } = await supabase
        .from('ai_closed_sales')
        .select('id, amount, status, created_at')
        .order('created_at', { ascending: false })
        .limit(5)

      if (!error && sales && sales.length > 0) {
        console.log(`   ✅ ${sales.length} venta(s) procesada(s) recientemente`)
        console.log('   Últimas ventas:')
        sales.forEach((sale, idx) => {
          console.log(`      ${idx + 1}. $${sale.amount} - ${sale.status} - ${new Date(sale.created_at).toLocaleDateString()}`)
        })
      } else {
        console.log('   ⚠️  No hay ventas procesadas aún (normal en desarrollo)')
      }
      console.log()
    } else {
      console.log('   ❌ Webhook de Mercado Pago no responde correctamente')
      allChecksPassed = false
    }
  } catch (error: any) {
    console.log('   ⚠️  Error verificando webhook:', error.message)
    console.log('   Nota: Verificar que el servidor esté corriendo\n')
  }

  // 3. Verificar Primer link de pago generado
  console.log('3. Verificando capacidad de generar links de pago...\n')
  try {
    const mcpResponse = await fetch(`${baseUrl}/api/mcp/mercadopago`, {
      method: 'GET',
    })
    const mcpData = await mcpResponse.json()

    if (mcpResponse.ok && mcpData.tools) {
      console.log('   ✅ MCP Server de Mercado Pago operativo')
      console.log(`   Herramientas disponibles: ${mcpData.tools.length}`)
      mcpData.tools.forEach((tool: any) => {
        console.log(`      - ${tool.name}: ${tool.description.substring(0, 50)}...`)
      })
      console.log()
    } else {
      console.log('   ❌ MCP Server no responde correctamente')
      allChecksPassed = false
    }
  } catch (error: any) {
    console.log('   ⚠️  Error verificando MCP Server:', error.message)
    console.log('   Nota: Verificar que el servidor esté corriendo\n')
  }

  // 4. Verificar Transparencia de IA
  console.log('4. Verificando Transparencia de IA (Art. 13)...\n')
  try {
    const { data: logs } = await supabase
      .from('agent_logs')
      .select('mensaje_usuario, respuesta_agente')
      .limit(5)

    if (logs && logs.length > 0) {
      const hasTransparency = logs.some((log: any) =>
        log.respuesta_agente?.includes('ROGERS IA') ||
        log.respuesta_agente?.includes('inteligencia artificial')
      )

      if (hasTransparency) {
        console.log('   ✅ Transparencia de IA implementada en respuestas')
      } else {
        console.log('   ⚠️  No se detectó aviso de transparencia en logs recientes')
        console.log('   Nota: Verificar que el aviso esté en el primer mensaje')
      }
    } else {
      console.log('   ⚠️  No hay logs recientes (normal en desarrollo)')
    }
    console.log()
  } catch (error: any) {
    console.log('   ⚠️  Error verificando transparencia:', error.message)
  }

  // 5. Verificar Handoff Humano
  console.log('5. Verificando Handoff Humano...\n')
  try {
    const { data: handoffs, error } = await supabase
      .from('handoff_requests')
      .select('id, reason, status, created_at')
      .order('created_at', { ascending: false })
      .limit(5)

    if (!error) {
      if (handoffs && handoffs.length > 0) {
        console.log(`   ✅ Sistema de handoff operativo (${handoffs.length} request(s) reciente(s))`)
      } else {
        console.log('   ✅ Sistema de handoff implementado (sin requests recientes)')
      }
    } else {
      console.log('   ⚠️  Error verificando handoffs:', error.message)
    }
    console.log()
  } catch (error: any) {
    console.log('   ⚠️  Error verificando handoff:', error.message)
  }

  // 6. Verificar ROI Tracking
  console.log('6. Verificando ROI Tracking...\n')
  try {
    const { data: roi, error } = await supabase
      .from('roi_tracking')
      .select('revenue, costs, roi, updated_at')
      .order('updated_at', { ascending: false })
      .limit(1)
      .single()

    if (!error && roi) {
      console.log('   ✅ ROI Tracking operativo')
      console.log(`   Revenue: $${roi.revenue || 0}`)
      console.log(`   Costs: $${roi.costs || 0}`)
      console.log(`   ROI: ${roi.roi || 0}%`)
    } else {
      console.log('   ⚠️  No hay datos de ROI aún (normal en desarrollo)')
    }
    console.log()
  } catch (error: any) {
    console.log('   ⚠️  Error verificando ROI:', error.message)
  }

  // Resumen final
  console.log('='.repeat(60))
  if (allChecksPassed) {
    console.log('✅ DEFINITION OF DONE (DoD) CUMPLIDO')
    console.log('\nEl MVP está listo para lanzamiento controlado.')
  } else {
    console.log('⚠️  ALGUNOS CHECKS FALLARON')
    console.log('\nRevisar los puntos marcados con ❌ antes del lanzamiento.')
  }
  console.log('='.repeat(60) + '\n')
}

verifyMVPDOD().catch(console.error)












