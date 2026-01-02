/**
 * Sistema de Riego Automático de Facturación
 * Flujo completo: Lead → Calificación → Propuesta → Pago → Confirmación
 */

import { createClient } from '@/lib/supabase/server'
import { getROITracker } from './roi-tracker'
import { createWhatsAppClient } from '@/lib/whatsapp/business-client'
import { createMercadoPagoClient } from '@/lib/mercadopago/checkout-client'

export interface BillingFlow {
  leadId: string
  userId: string
  clientId?: string
  amount: number
  currency?: string
  description: string
}

/**
 * Sistema de Facturación Automática
 */
export class BillingAutomation {
  private supabase = createClient()
  private roiTracker = getROITracker()
  private whatsapp = createWhatsAppClient()
  private mercadopago = createMercadoPagoClient()

  /**
   * Flujo completo de facturación automática
   */
  async executeBillingFlow(flow: BillingFlow): Promise<{
    success: boolean
    paymentLink?: string
    paymentId?: string
    steps: string[]
  }> {
    const steps: string[] = []

    try {
      // 1. Calificar lead (si no está calificado)
      steps.push('1. Calificando lead...')
      const score = await this.qualifyLead(flow.leadId, flow.userId)
      
      if (score < 70) {
        return {
          success: false,
          steps: [...steps, 'Lead no calificado (score < 70)'],
        }
      }

      // 2. Generar propuesta
      steps.push('2. Generando propuesta...')
      const proposal = await this.generateProposal(flow)

      // 3. Crear link de pago
      steps.push('3. Creando link de pago...')
      const paymentLink = await this.createPaymentLink(flow)

      // 4. Enviar por WhatsApp
      steps.push('4. Enviando por WhatsApp...')
      await this.sendPaymentLink(flow, paymentLink.url, proposal)

      // 5. Registrar en sistema
      steps.push('5. Registrando en sistema...')
      await this.registerBillingFlow(flow, paymentLink.id, proposal)

      return {
        success: true,
        paymentLink: paymentLink.url,
        paymentId: paymentLink.id,
        steps: [...steps, '✅ Flujo completo ejecutado'],
      }
    } catch (error: any) {
      return {
        success: false,
        steps: [...steps, `❌ Error: ${error.message}`],
      }
    }
  }

  /**
   * Califica lead automáticamente
   */
  private async qualifyLead(leadId: string, userId: string): Promise<number> {
    const { calculateDeterministicScore } = await import('@/lib/services/scoring')
    return await calculateDeterministicScore(leadId)
  }

  /**
   * Genera propuesta automáticamente
   */
  private async generateProposal(flow: BillingFlow): Promise<string> {
    // Template de propuesta para Exploration Milestone
    if (flow.amount === 800 && flow.currency === 'USD') {
      return `Exploration Milestone - $800 USD

Análisis completo de tu negocio para identificar oportunidades de automatización con IA.

Incluye:
- AI Audit completo
- Identificación de SaaS Sprawl
- Recomendaciones estratégicas
- Plan de implementación

Duración: 2 semanas
ROI esperado: 4.2x en sectores financieros`
    }

    return `Propuesta personalizada - ${flow.currency || 'ARS'} ${flow.amount}

${flow.description}`
  }

  /**
   * Crea link de pago en Mercado Pago
   */
  private async createPaymentLink(flow: BillingFlow): Promise<{
    id: string
    url: string
  }> {
    const preference = await this.mercadopago.createPreference({
      items: [
        {
          title: flow.description,
          quantity: 1,
          unit_price: flow.amount,
          currency_id: flow.currency === 'USD' ? 'USD' : 'ARS',
        },
      ],
      back_urls: {
        success: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=success`,
        failure: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=failure`,
        pending: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=pending`,
      },
      metadata: {
        lead_id: flow.leadId,
        user_id: flow.userId,
        flow_type: 'billing_automation',
      },
    })

    return {
      id: preference.id,
      url: preference.init_point || preference.sandbox_init_point || '',
    }
  }

  /**
   * Envía link de pago por WhatsApp
   */
  private async sendPaymentLink(
    flow: BillingFlow,
    paymentUrl: string,
    proposal: string
  ): Promise<void> {
    if (!flow.clientId) return

    // Obtener número de WhatsApp del cliente
    const { data: client } = await this.supabase
      .from('clients')
      .select('telefono, nombre')
      .eq('id', flow.clientId)
      .single()

    if (!client?.telefono) return

    const message = `Hola ${client.nombre || ''}! 👋

${proposal}

Link de pago: ${paymentUrl}

Una vez completado el pago, recibirás la confirmación automáticamente.`

    await this.whatsapp.sendMessage(client.telefono, message)
  }

  /**
   * Registra flujo de facturación
   */
  private async registerBillingFlow(
    flow: BillingFlow,
    paymentId: string,
    proposal: string
  ): Promise<void> {
    await this.supabase.from('agent_logs').insert({
      user_id: flow.userId,
      client_id: flow.clientId,
      tipo_evento: 'billing_flow_executed',
      metadata: {
        lead_id: flow.leadId,
        payment_id: paymentId,
        amount: flow.amount,
        currency: flow.currency,
        proposal,
        executed_at: new Date().toISOString(),
      },
    })
  }

  /**
   * Procesa pago confirmado (desde webhook)
   */
  async processConfirmedPayment(
    paymentId: string,
    amount: number,
    userId: string,
    clientId?: string
  ): Promise<void> {
    // 1. Registrar venta cerrada
    await this.roiTracker.recordSale(userId, amount, clientId, paymentId)

    // 2. Enviar confirmación por WhatsApp
    if (clientId) {
      const { data: client } = await this.supabase
        .from('clients')
        .select('telefono, nombre')
        .eq('id', clientId)
        .single()

      if (client?.telefono) {
        const message = `✅ Pago confirmado!

Gracias por tu pago de ${amount} ${process.env.MERCADOPAGO_CURRENCY || 'ARS'}.

Tu propuesta está siendo procesada. Te contactaremos pronto con los detalles.

¡Gracias por confiar en Rogers IA! 🚀`

        await this.whatsapp.sendMessage(client.telefono, message)
      }
    }

    // 3. Actualizar ROI (ya se hace automáticamente con triggers)
    // 4. Registrar en ai_closed_sales (ya se hace en recordSale)
  }
}

/**
 * Instancia singleton
 */
let billingAutomationInstance: BillingAutomation | null = null

export function getBillingAutomation(): BillingAutomation {
  if (!billingAutomationInstance) {
    billingAutomationInstance = new BillingAutomation()
  }
  return billingAutomationInstance
}





