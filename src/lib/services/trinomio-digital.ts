/**
 * Sistema del Trinomio Digital
 * WhatsApp + Instagram Shopping + Mercado Pago
 * Pipeline completo de ventas autónomo
 */

import { createClient } from '@/lib/supabase/server'
import { getWhatsAppOperator } from '@/lib/agents/actions/whatsapp-operator'
import { getInstagramShoppingClient } from '@/lib/integrations/instagram/shopping-client'
import { getMercadoPagoMCPServer } from '@/lib/mercadopago/mcp-server'
import { getBillingAutomation } from './billing-automation'
import { getLeadSegmentation } from './lead-segmentation'
import { getROITracker } from './roi-tracker'

export interface TrinomioFlow {
  source: 'instagram' | 'whatsapp' | 'web'
  leadId: string
  userId: string
  clientId?: string
  amount?: number
  currency?: string
}

/**
 * Sistema del Trinomio Digital
 */
export class TrinomioDigital {
  /**
   * Ejecuta flujo completo del Trinomio Digital
   */
  async executeTrinomioFlow(flow: TrinomioFlow): Promise<{
    success: boolean
    steps: string[]
    paymentLink?: string
    whatsappSent?: boolean
  }> {
    const steps: string[] = []
    const supabase = await createClient()

    try {
      // 1. Capturar lead desde fuente
      steps.push('1. Capturando lead desde fuente...')
      
      let clientId = flow.clientId

      if (!clientId && flow.source === 'instagram') {
        const instagram = getInstagramShoppingClient()
        const result = await instagram.processDirectMessage(
          {
            from: flow.leadId,
            message: 'Interesado en servicios',
            messageId: `insta-${Date.now()}`,
            timestamp: new Date().toISOString(),
          },
          flow.userId
        )
        clientId = result.clientId
        steps.push(`   Lead capturado desde Instagram: ${result.leadCreated ? 'Sí' : 'No'}`)
      }

      if (!clientId) {
        return {
          success: false,
          steps: [...steps, 'Error: No se pudo crear/capturar lead'],
        }
      }

      // 2. Calificar lead automáticamente
      steps.push('2. Calificando lead automáticamente...')
      const segmentation = getLeadSegmentation()
      const segmentResult = await segmentation.segmentLead(clientId, flow.userId)
      steps.push(`   Score: ${segmentResult.score}, Segmento: ${segmentResult.segment}`)

      // 3. Si está calificado (score > 70), generar propuesta
      if (segmentResult.score >= 70) {
        steps.push('3. Lead calificado - Generando propuesta...')

        // Usar Exploration Milestone si no hay monto específico
        const amount = flow.amount || 800
        const currency = flow.currency || 'USD'

        // 4. Crear link de pago usando MCP Server
        steps.push('4. Creando link de pago con MCP Server...')
        const mcpServer = getMercadoPagoMCPServer()
        const paymentResult = await mcpServer.processNaturalLanguageRequest(
          `crear link de pago de $${amount} ${currency} para Exploration Milestone`,
          {
            amount,
            currency,
            description: `Exploration Milestone - Rogers IA - $${amount} ${currency}`,
            metadata: {
              lead_id: clientId,
              user_id: flow.userId,
              source: flow.source,
              flow_type: 'trinomio_digital',
            },
          }
        )

        if (!paymentResult.success || !paymentResult.result) {
          return {
            success: false,
            steps: [...steps, `Error creando link de pago: ${paymentResult.error}`],
          }
        }

        const paymentLink = (paymentResult.result as any).payment_link

        // 5. Enviar por WhatsApp automáticamente
        steps.push('5. Enviando link de pago por WhatsApp...')
        const whatsapp = getWhatsAppOperator()
        
        // Obtener número de WhatsApp del cliente
        const { data: client } = await supabase
          .from('clients')
          .select('whatsapp, nombre, telefono')
          .eq('id', clientId)
          .single()

        if (client?.whatsapp || client?.telefono) {
          const phoneNumber = client.whatsapp || client.telefono
          const message = `Hola ${client.nombre || ''}! 👋\n\n` +
            `Tu propuesta de Exploration Milestone está lista.\n\n` +
            `Link de pago: ${paymentLink}\n\n` +
            `Una vez completado el pago, recibirás la confirmación automáticamente.`

          await whatsapp.sendWhatsAppMessage(phoneNumber, message)
          steps.push('   WhatsApp enviado exitosamente')
        } else {
          steps.push('   ⚠️  Cliente no tiene WhatsApp configurado')
        }

        // 6. Registrar en sistema
        steps.push('6. Registrando en sistema...')
        await supabase.from('agent_logs').insert({
          user_id: flow.userId,
          client_id: clientId,
          tipo_evento: 'trinomio_flow_executed',
          metadata: {
            source: flow.source,
            amount,
            currency,
            payment_link: paymentLink,
            segment: segmentResult.segment,
            score: segmentResult.score,
            executed_at: new Date().toISOString(),
          },
        })

        return {
          success: true,
          steps: [...steps, '✅ Flujo completo ejecutado'],
          paymentLink,
          whatsappSent: !!(client?.whatsapp || client?.telefono),
        }
      } else {
        // Lead no calificado, enviar a nurturing
        steps.push('3. Lead no calificado - Enviando a nurturing...')
        
        const { data: client } = await supabase
          .from('clients')
          .select('whatsapp, telefono, nombre')
          .eq('id', clientId)
          .single()

        if (client?.whatsapp || client?.telefono) {
          const whatsapp = getWhatsAppOperator()
          const message = `Hola ${client.nombre || ''}! 👋\n\n` +
            `Gracias por tu interés. Te mantendremos informado sobre nuestras soluciones.\n\n` +
            `Si tenés alguna consulta, escribinos!`

          await whatsapp.sendWhatsAppMessage(client.whatsapp || client.telefono, message)
        }

        return {
          success: true,
          steps: [...steps, 'Lead enviado a nurturing (score < 70)'],
        }
      }
    } catch (error: any) {
      return {
        success: false,
        steps: [...steps, `❌ Error: ${error.message}`],
      }
    }
  }

  /**
   * Procesa pago confirmado del Trinomio Digital
   */
  async processTrinomioPayment(
    paymentId: string,
    userId: string,
    clientId: string
  ): Promise<void> {
    const billing = getBillingAutomation()
    const roiTracker = getROITracker()

    // Obtener información del pago
    const mcpServer = getMercadoPagoMCPServer()
    const paymentInfo = await mcpServer.executeTool({
      tool: 'get_payment_info',
      parameters: { payment_id: paymentId },
    })

    if (paymentInfo.success && paymentInfo.result) {
      const payment = paymentInfo.result as any

      if (payment.status === 'approved') {
        // Procesar pago confirmado
        await billing.processConfirmedPayment(
          paymentId,
          payment.amount,
          userId,
          clientId
        )

        // Actualizar ROI (ya se hace automáticamente con triggers)
        // Registrar en logs
        const supabase = await createClient()
        await supabase.from('agent_logs').insert({
          user_id: userId,
          client_id: clientId,
          tipo_evento: 'trinomio_payment_confirmed',
          metadata: {
            payment_id: paymentId,
            amount: payment.amount,
            currency: payment.currency,
            source: 'trinomio_digital',
            confirmed_at: new Date().toISOString(),
          },
        })
      }
    }
  }
}

/**
 * Instancia singleton
 */
let trinomioInstance: TrinomioDigital | null = null

export function getTrinomioDigital(): TrinomioDigital {
  if (!trinomioInstance) {
    trinomioInstance = new TrinomioDigital()
  }
  return trinomioInstance
}












