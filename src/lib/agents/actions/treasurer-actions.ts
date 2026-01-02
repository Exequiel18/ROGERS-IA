/**
 * Acciones del Agente Tesorero
 * Genera links de pago reales en Mercado Pago cuando detecta intención
 * Conecta con WhatsApp para enviar el link automáticamente
 */

import { generatePaymentLink } from '@/lib/mercadopago/payment-link-generator'
import { getWhatsAppOperator } from './whatsapp-operator'
import { createClient } from '@/lib/supabase/server'

export interface PaymentIntent {
  userId: string
  clientId: string
  monto: number
  descripcion: string
  tipo: 'seña' | 'venta_completa'
  clientWhatsApp?: string
}

export interface TreasurerActionResult {
  success: boolean
  paymentLink?: string
  preferenceId?: string
  trackingId?: string
  messageSent?: boolean
  error?: string
}

/**
 * Agente Tesorero - Genera pagos automáticamente
 */
export class TreasurerActions {
  /**
   * Genera link de pago y lo envía automáticamente
   * Este es el método que "escucha" la conversación y actúa
   */
  async generateAndSendPayment(
    intent: PaymentIntent
  ): Promise<TreasurerActionResult> {
    try {
      // 1. Generar link de pago en Mercado Pago
      const paymentResult = await generatePaymentLink({
        userId: intent.userId,
        clientId: intent.clientId,
        monto: intent.monto,
        descripcion: intent.descripcion,
        tipo: intent.tipo,
      })

      // 2. Enviar link por WhatsApp si está disponible
      let messageSent = false
      if (intent.clientWhatsApp && paymentResult.paymentLink.link_pago) {
        const operator = getWhatsAppOperator()
        const message = this.buildPaymentMessage(
          paymentResult.paymentLink.link_pago,
          intent.monto,
          intent.descripcion
        )

        messageSent = await operator.sendWhatsAppMessage(
          intent.clientWhatsApp,
          message
        )
      }

      // 3. Registrar acción en logs
      const supabase = await createClient()
      await supabase.from('agent_logs').insert({
        user_id: intent.userId,
        client_id: intent.clientId,
        tipo_evento: 'pago_generado',
        metadata: {
          monto: intent.monto,
          tipo: intent.tipo,
          preferenceId: paymentResult.paymentLink.preference_id,
          linkPago: paymentResult.paymentLink.link_pago,
          messageSent,
        },
      })

      return {
        success: true,
        paymentLink: paymentResult.paymentLink.link_pago,
        preferenceId: paymentResult.paymentLink.preference_id,
        trackingId: paymentResult.tracking.id,
        messageSent,
      }
    } catch (error: any) {
      console.error('Error generando pago:', error)
      return {
        success: false,
        error: error.message,
      }
    }
  }

  /**
   * Construye mensaje para enviar link de pago
   */
  private buildPaymentMessage(
    link: string,
    monto: number,
    descripcion: string
  ): string {
    return `💰 Link de Pago Generado

${descripcion}
Monto: $${monto.toLocaleString('es-AR')} ARS

Pagar aquí: ${link}

Este link expira en 24 horas.`
  }

  /**
   * Detecta intención de pago desde una conversación
   * Se integra con el análisis de intenciones del RAG
   */
  async detectPaymentIntent(
    userId: string,
    clientId: string,
    conversationText: string
  ): Promise<{
    hasIntent: boolean
    confidence: number
    suggestedAmount?: number
    suggestedDescription?: string
  }> {
    const lowerText = conversationText.toLowerCase()

    // Palabras clave de intención de pago
    const paymentKeywords = [
      'pagar',
      'comprar',
      'seña',
      'reservar',
      'quiero',
      'acepto',
      'de acuerdo',
    ]

    const hasKeywords = paymentKeywords.some((keyword) =>
      lowerText.includes(keyword)
    )

    // Detectar monto mencionado
    const amountMatch = conversationText.match(/\$?\s*(\d{1,3}(?:\.\d{3})*(?:,\d{2})?)/)
    const suggestedAmount = amountMatch
      ? parseFloat(amountMatch[1].replace(/\./g, '').replace(',', '.'))
      : undefined

    // Calcular confianza
    let confidence = 0
    if (hasKeywords) confidence += 0.5
    if (suggestedAmount) confidence += 0.3
    if (lowerText.includes('seña') || lowerText.includes('reservar')) {
      confidence += 0.2
    }

    return {
      hasIntent: confidence > 0.5,
      confidence,
      suggestedAmount,
      suggestedDescription: hasKeywords
        ? 'Pago detectado desde conversación'
        : undefined,
    }
  }

  /**
   * Procesa automáticamente cuando detecta intención de pago
   */
  async processPaymentIntent(
    userId: string,
    clientId: string,
    conversationText: string
  ): Promise<TreasurerActionResult> {
    // Detectar intención
    const intent = await this.detectPaymentIntent(
      userId,
      clientId,
      conversationText
    )

    if (!intent.hasIntent || intent.confidence < 0.7) {
      return {
        success: false,
        error: 'Intención de pago no suficientemente clara',
      }
    }

    // Obtener datos del cliente
    const supabase = await createClient()
    const { data: client } = await supabase
      .from('clients')
      .select('whatsapp')
      .eq('id', clientId)
      .single()

    // Generar y enviar pago
    return this.generateAndSendPayment({
      userId,
      clientId,
      monto: intent.suggestedAmount || 10000, // Default si no se menciona
      descripcion: intent.suggestedDescription || 'Pago ROGERS IA',
      tipo: 'seña',
      clientWhatsApp: client?.whatsapp,
    })
  }
}

/**
 * Instancia singleton
 */
let treasurerActionsInstance: TreasurerActions | null = null

export function getTreasurerActions(): TreasurerActions {
  if (!treasurerActionsInstance) {
    treasurerActionsInstance = new TreasurerActions()
  }
  return treasurerActionsInstance
}














