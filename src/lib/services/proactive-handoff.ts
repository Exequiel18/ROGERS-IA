/**
 * Servicio de Handoff Humano Proactivo
 * Optimizado para <1 segundo cuando scoring > 70%
 * Pausa IA y alerta al dueño inmediatamente
 */

import { createClient } from '@/lib/supabase/server'
import { createWhatsAppClient } from '@/lib/whatsapp/business-client'
import { calculateDeterministicScore } from '@/lib/services/scoring'

export interface ProactiveHandoffTrigger {
  userId: string
  clientId: string
  clientScore: number
  conversationContext: {
    lastMessage: string
    messageHistory: Array<{ role: 'user' | 'assistant'; content: string }>
  }
  detectedAt: Date
}

export interface HandoffExecutionResult {
  executed: boolean
  handoffTime: number // milisegundos
  alertSent: boolean
  iaPaused: boolean
  message: string
}

/**
 * Servicio de Handoff Proactivo
 * Optimizado para <1 segundo
 */
export class ProactiveHandoffService {
  /**
   * Detecta y ejecuta handoff si scoring > 70%
   * Optimizado para <1 segundo
   */
  async detectAndExecuteHandoff(
    trigger: ProactiveHandoffTrigger
  ): Promise<HandoffExecutionResult> {
    const startTime = Date.now()

    // 1. Verificar scoring (CRÍTICO - debe ser rápido)
    if (trigger.clientScore < 70) {
      return {
        executed: false,
        handoffTime: Date.now() - startTime,
        alertSent: false,
        iaPaused: false,
        message: 'Scoring insuficiente para handoff',
      }
    }

    // 2. Calcular scoring determinista en tiempo real (si no está disponible)
    let finalScore = trigger.clientScore
    if (trigger.clientScore === 70) {
      // Calcular scoring determinista rápido
      const scoring = calculateDeterministicScore({
        dolor: this.detectPainLevel(trigger.conversationContext.lastMessage),
        pago: 80, // Asumimos alta capacidad de pago si scoring es 70+
        facilidad: 80,
        riesgo: 20,
      })
      finalScore = scoring.scoreTotal
    }

    if (finalScore < 70) {
      return {
        executed: false,
        handoffTime: Date.now() - startTime,
        alertSent: false,
        iaPaused: false,
        message: 'Scoring determinista insuficiente',
      }
    }

    // 3. Ejecutar handoff en paralelo (optimización)
    const [alertResult, pauseResult] = await Promise.all([
      this.sendImmediateAlert(trigger),
      this.pauseIA(trigger.userId, trigger.clientId),
    ])

    const handoffTime = Date.now() - startTime

    return {
      executed: true,
      handoffTime,
      alertSent: alertResult.sent,
      iaPaused: pauseResult.paused,
      message: `Handoff ejecutado en ${handoffTime}ms`,
    }
  }

  /**
   * Envía alerta inmediata al dueño (<1 segundo)
   */
  private async sendImmediateAlert(
    trigger: ProactiveHandoffTrigger
  ): Promise<{ sent: boolean; messageId?: string }> {
    const supabase = await createClient()
    const whatsappClient = createWhatsAppClient()

    // Obtener datos del dueño y cliente en paralelo
    const [ownerResult, clientResult] = await Promise.all([
      supabase
        .from('users')
        .select('whatsapp, nombre')
        .eq('id', trigger.userId)
        .single(),
      supabase
        .from('clients')
        .select('nombre, telefono, whatsapp, score_calificacion')
        .eq('id', trigger.clientId)
        .single(),
    ])

    const owner = ownerResult.data
    const client = clientResult.data

    if (!owner?.whatsapp) {
      return { sent: false }
    }

    // Construir mensaje optimizado (corto y directo)
    const alertMessage = this.buildOptimizedAlertMessage(
      client?.nombre || 'Cliente',
      trigger.clientScore,
      client?.whatsapp || client?.telefono || 'N/A'
    )

    // Enviar por WhatsApp (prioridad alta)
    try {
      await whatsappClient.sendTextMessage(owner.whatsapp, alertMessage)
      return { sent: true }
    } catch (error) {
      console.error('Error enviando alerta handoff:', error)
      return { sent: false }
    }
  }

  /**
   * Construye mensaje de alerta optimizado (<1 segundo)
   */
  private buildOptimizedAlertMessage(
    clientName: string,
    score: number,
    clientContact: string
  ): string {
    // Mensaje ultra-corto para velocidad
    return `🚨 OPORTUNIDAD ALTA (${score}%)\n\nCliente: ${clientName}\nContacto: ${clientContact}\n\nContacta AHORA. IA pausada.`
  }

  /**
   * Pausa IA para el cliente
   */
  private async pauseIA(userId: string, clientId: string): Promise<{ paused: boolean }> {
    const supabase = await createClient()

    // Marcar conversación como escalada (pausa IA)
    const { error } = await supabase
      .from('conversaciones')
      .update({ estado: 'escalada' })
      .eq('user_id', userId)
      .eq('client_id', clientId)
      .eq('estado', 'activa')

    if (error) {
      console.error('Error pausando IA:', error)
      return { paused: false }
    }

    // Registrar handoff en logs
    await supabase.from('agent_logs').insert({
      user_id: userId,
      client_id: clientId,
      tipo_evento: 'handoff_humano',
      metadata: {
        handoff_type: 'proactive',
        handoff_reason: 'scoring_high',
        handoff_at: new Date().toISOString(),
      },
    })

    return { paused: true }
  }

  /**
   * Detecta nivel de dolor en mensaje (rápido)
   */
  private detectPainLevel(message: string): number {
    const lowerMessage = message.toLowerCase()
    let painLevel = 50

    // Palabras clave de dolor alto (búsqueda rápida)
    if (
      lowerMessage.includes('no tengo tiempo') ||
      lowerMessage.includes('estoy saturado') ||
      lowerMessage.includes('urgente')
    ) {
      painLevel = 85
    } else if (
      lowerMessage.includes('difícil') ||
      lowerMessage.includes('complicado') ||
      lowerMessage.includes('lento')
    ) {
      painLevel = 65
    }

    return painLevel
  }
}

/**
 * Instancia singleton del servicio
 */
let proactiveHandoffInstance: ProactiveHandoffService | null = null

export function getProactiveHandoffService(): ProactiveHandoffService {
  if (!proactiveHandoffInstance) {
    proactiveHandoffInstance = new ProactiveHandoffService()
  }
  return proactiveHandoffInstance
}













