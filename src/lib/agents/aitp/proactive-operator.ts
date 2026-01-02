/**
 * Agente "Operador Proactivo" (Service-as-a-Software)
 * No responde preguntas; cierra ventas
 * Detecta Intención de Compra (>70% scoring) y genera link de pago automáticamente
 * Lógica Liam Ottley: Las empresas no quieren software, quieren resultados
 */

import { getTreasurerActions } from '../actions/treasurer-actions'
import { getWhatsAppOperator } from '../actions/whatsapp-operator'
import { createClient } from '@/lib/supabase/server'
import { emitPaymentForValueUnit } from '@/lib/services/payments'
import { calculateDeterministicScore } from '@/lib/services/scoring'
import type { AgentTask, AgentResult } from '../types'

export interface ProactiveOperatorAction {
  type: 'close_sale' | 'generate_payment' | 'confirm_appointment' | 'nurture_lead'
  confidence: number
  valueUnitType: 'turno_confirmado' | 'seña_cobrada' | 'lead_calificado'
  amount: number
  message: string
}

/**
 * Agente Operador Proactivo
 * Cierra ventas, no responde preguntas
 */
export class ProactiveOperatorAgent {
  /**
   * Detecta intención de compra y cierra venta automáticamente
   */
  async detectAndCloseSale(
    userId: string,
    clientId: string,
    conversationContext: {
      lastMessage: string
      messageHistory: Array<{ role: 'user' | 'assistant'; content: string }>
      clientScore?: number
    }
  ): Promise<{
    actionTaken: ProactiveOperatorAction | null
    paymentLinkGenerated: boolean
    valueUnitCreated: boolean
  }> {
    const supabase = await createClient()

    // 1. Obtener scoring del cliente
    const { data: client } = await supabase
      .from('clients')
      .select('score_calificacion, nombre')
      .eq('id', clientId)
      .single()

    const clientScore = client?.score_calificacion || conversationContext.clientScore || 0

    // 2. Si scoring > 70%, cerrar venta inmediatamente
    if (clientScore > 70) {
      // Calcular scoring determinista en tiempo real
      const scoring = calculateDeterministicScore({
        dolor: this.detectPainLevel(conversationContext.lastMessage),
        pago: clientScore,
        facilidad: 80, // Asumimos alta facilidad
        riesgo: 20, // Riesgo bajo
      })

      if (scoring.scoreTotal > 70) {
        // 3. Generar link de pago automáticamente
        const paymentResult = await this.generatePaymentLink(
          userId,
          clientId,
          conversationContext
        )

        // 4. Enviar mensaje de cierre
        const closeMessage = this.buildCloseMessage(
          client?.nombre || 'Cliente',
          paymentResult.amount,
          paymentResult.paymentLink
        )

        const operator = getWhatsAppOperator()
        await operator.sendWhatsAppMessage(
          conversationContext.lastMessage.includes('+') 
            ? conversationContext.lastMessage.match(/\+?\d{10,}/)?.[0] || ''
            : '', // Extraer número si está en el mensaje
          closeMessage
        )

        return {
          actionTaken: {
            type: 'close_sale',
            confidence: scoring.scoreTotal / 100,
            valueUnitType: 'seña_cobrada',
            amount: paymentResult.amount,
            message: closeMessage,
          },
          paymentLinkGenerated: true,
          valueUnitCreated: true,
        }
      }
    }

    // Si no hay intención alta, nurturing
    return {
      actionTaken: {
        type: 'nurture_lead',
        confidence: clientScore / 100,
        valueUnitType: 'lead_calificado',
        amount: 0,
        message: 'Lead en proceso de nurturing',
      },
      paymentLinkGenerated: false,
      valueUnitCreated: false,
    }
  }

  /**
   * Detecta nivel de dolor en el mensaje
   */
  private detectPainLevel(message: string): number {
    const lowerMessage = message.toLowerCase()
    let painLevel = 50 // Base

    // Palabras clave de dolor alto
    const highPainKeywords = [
      'no tengo tiempo',
      'estoy saturado',
      'no puedo más',
      'urgente',
      'problema',
      'perdiendo',
      'desesperado',
    ]

    // Palabras clave de dolor medio
    const mediumPainKeywords = [
      'difícil',
      'complicado',
      'lento',
      'manual',
      'tedioso',
    ]

    if (highPainKeywords.some((keyword) => lowerMessage.includes(keyword))) {
      painLevel = 85
    } else if (mediumPainKeywords.some((keyword) => lowerMessage.includes(keyword))) {
      painLevel = 65
    }

    return painLevel
  }

  /**
   * Genera link de pago automáticamente
   */
  private async generatePaymentLink(
    userId: string,
    clientId: string,
    context: {
      lastMessage: string
      messageHistory: Array<{ role: 'user' | 'assistant'; content: string }>
    }
  ): Promise<{
    paymentLink: string
    amount: number
    description: string
  }> {
    // Determinar monto basado en contexto
    let amount = 50000 // ARS - Seña estándar
    let description = 'Seña de reserva - ROGERS IA'

    // Detectar si menciona monto específico
    const amountMatch = context.lastMessage.match(/\$?(\d{1,3}(?:\.\d{3})*(?:,\d{2})?)/)
    if (amountMatch) {
      const amountStr = amountMatch[1].replace(/\./g, '').replace(',', '.')
      amount = parseFloat(amountStr) || amount
    }

    // Generar Unidad de Valor y link de pago
    const paymentResult = await emitPaymentForValueUnit({
      userId,
      clientId,
      valueUnitType: 'seña_cobrada',
      amount,
      description,
      metadata: {
        source: 'proactive_operator',
        context: context.lastMessage,
      },
    })

    return {
      paymentLink: paymentResult.paymentLink,
      amount,
      description,
    }
  }

  /**
   * Construye mensaje de cierre
   */
  private buildCloseMessage(
    clientName: string,
    amount: number,
    paymentLink: string
  ): string {
    return `🚀 ${clientName}, tu operador proactivo detectó que estás listo para avanzar.

He generado tu link de pago de $${amount.toLocaleString('es-AR')} ARS.

${paymentLink}

ROGERS IA no es un bot que responde. Es un operador que genera Unidades de Valor.

Paga ahora y empezá a ver resultados desde el día 1. 💰`
  }

  /**
   * Ejecuta tarea del Agente Operador Proactivo
   */
  async executeTask(task: AgentTask): Promise<AgentResult> {
    const { action, userId, clientId, conversationContext } = task.metadata as any

    try {
      switch (action) {
        case 'detect-and-close-sale':
          if (!userId || !clientId || !conversationContext) {
            throw new Error('userId, clientId y conversationContext requeridos')
          }

          const result = await this.detectAndCloseSale(
            userId,
            clientId,
            conversationContext
          )

          return {
            taskId: task.id,
            agentRole: 'treasurer',
            status: 'completed',
            output: result,
            bmadCompliant: true,
          }

        default:
          throw new Error(`Acción no reconocida: ${action}`)
      }
    } catch (error: any) {
      return {
        taskId: task.id,
        agentRole: 'treasurer',
        status: 'error',
        error: error.message,
        bmadCompliant: false,
      }
    }
  }
}

/**
 * Instancia singleton del Agente Operador Proactivo
 */
let proactiveOperatorInstance: ProactiveOperatorAgent | null = null

export function getProactiveOperatorAgent(): ProactiveOperatorAgent {
  if (!proactiveOperatorInstance) {
    proactiveOperatorInstance = new ProactiveOperatorAgent()
  }
  return proactiveOperatorInstance
}













