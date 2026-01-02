/**
 * Gestor de Hand-off (Traspaso a Humano)
 * Detecta anomalías y coordina traspaso a agente humano
 */

import { createClient } from '@/lib/supabase/server'

export interface HandoffRequest {
  userId: string
  clientId?: string
  conversationId?: string
  reason: 'anomalia' | 'solicitud_cliente' | 'escalacion' | 'error'
  priority?: 'low' | 'medium' | 'high' | 'critical'
  description?: string
  metadata?: Record<string, unknown>
}

export interface AnomalyDetection {
  type: 'payment_failure' | 'conversation_error' | 'api_error' | 'unusual_behavior'
  severity: 'low' | 'medium' | 'high' | 'critical'
  description: string
  metadata?: Record<string, unknown>
}

/**
 * Gestor de Hand-off
 */
export class HandoffManager {
  /**
   * Crea una solicitud de hand-off
   */
  async createHandoffRequest(request: HandoffRequest): Promise<{
    id: string
    status: string
  }> {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('handoff_requests')
      .insert({
        user_id: request.userId,
        client_id: request.clientId,
        conversation_id: request.conversationId,
        reason: request.reason,
        priority: request.priority || 'medium',
        agent_notes: request.description,
        metadata: request.metadata || {},
      })
      .select('id, status')
      .single()

    if (error) {
      throw new Error(`Error creando hand-off: ${error.message}`)
    }

    // Notificar al usuario (WhatsApp, email, etc.)
    await this.notifyHandoffRequest(request.userId, data.id, request)

    return {
      id: data.id,
      status: data.status,
    }
  }

  /**
   * Detecta si se requiere hand-off basado en anomalías
   */
  async detectHandoffRequired(
    userId: string,
    clientId: string,
    conversationText: string,
    metadata?: Record<string, unknown>
  ): Promise<{
    required: boolean
    reason?: HandoffRequest['reason']
    priority?: HandoffRequest['priority']
  }> {
    // Palabras clave que indican necesidad de humano
    const humanKeywords = [
      'hablar con humano',
      'quiero hablar con alguien',
      'agente humano',
      'persona real',
      'no es un bot',
      'problema',
      'reclamo',
      'queja',
      'no funciona',
      'error',
      'no entiendo',
    ]

    const text = conversationText.toLowerCase()

    // Verificar palabras clave
    const hasHumanRequest = humanKeywords.some((keyword) => text.includes(keyword))

    if (hasHumanRequest) {
      return {
        required: true,
        reason: 'solicitud_cliente',
        priority: 'high',
      }
    }

    // Verificar si hay errores recientes
    const supabase = await createClient()
    const { data: recentErrors } = await supabase
      .from('agent_logs')
      .select('id')
      .eq('user_id', userId)
      .eq('client_id', clientId)
      .eq('tipo_evento', 'error')
      .gte('created_at', new Date(Date.now() - 5 * 60 * 1000).toISOString())
      .limit(3)

    if (recentErrors && recentErrors.length >= 3) {
      return {
        required: true,
        reason: 'anomalia',
        priority: 'critical',
      }
    }

    // Verificar anomalías detectadas
    const { data: anomalies } = await supabase
      .from('anomalies_detected')
      .select('id, severity')
      .eq('user_id', userId)
      .eq('client_id', clientId)
      .eq('resolved', false)
      .in('severity', ['high', 'critical'])
      .limit(1)

    if (anomalies && anomalies.length > 0) {
      return {
        required: true,
        reason: 'anomalia',
        priority: anomalies[0].severity as HandoffRequest['priority'],
      }
    }

    return {
      required: false,
    }
  }

  /**
   * Registra una anomalía
   */
  async registerAnomaly(
    userId: string,
    anomaly: AnomalyDetection,
    clientId?: string
  ): Promise<void> {
    const supabase = await createClient()

    await supabase.from('anomalies_detected').insert({
      user_id: userId,
      client_id: clientId,
      anomaly_type: anomaly.type,
      severity: anomaly.severity,
      description: anomaly.description,
      metadata: anomaly.metadata || {},
    })

    // Si es crítica, crear hand-off automático
    if (anomaly.severity === 'critical' || anomaly.severity === 'high') {
      await this.createHandoffRequest({
        userId,
        clientId,
        reason: 'anomalia',
        priority: anomaly.severity,
        description: anomaly.description,
        metadata: anomaly.metadata,
      })
    }
  }

  /**
   * Notifica al usuario sobre hand-off requerido
   */
  private async notifyHandoffRequest(
    userId: string,
    handoffId: string,
    request: HandoffRequest
  ): Promise<void> {
    const supabase = await createClient()

    // Obtener datos del usuario
    const { data: user } = await supabase
      .from('users')
      .select('whatsapp_number, email')
      .eq('id', userId)
      .single()

    if (user?.whatsapp_number) {
      // Enviar notificación por WhatsApp
      const { createWhatsAppClient } = await import('@/lib/whatsapp/business-client')
      const whatsapp = createWhatsAppClient()

      const message = `🚨 Hand-off requerido\n\n` +
        `Razón: ${request.reason}\n` +
        `Prioridad: ${request.priority}\n` +
        `ID: ${handoffId}\n\n` +
        `Revisá el dashboard para más detalles.`

      await whatsapp.sendMessage(user.whatsapp_number, message).catch((error) => {
        console.error('Error enviando notificación WhatsApp:', error)
      })
    }
  }

  /**
   * Resuelve un hand-off
   */
  async resolveHandoff(
    handoffId: string,
    userId: string,
    notes: string
  ): Promise<void> {
    const supabase = await createClient()

    await supabase
      .from('handoff_requests')
      .update({
        status: 'resolved',
        human_notes: notes,
        resolved_at: new Date().toISOString(),
      })
      .eq('id', handoffId)
      .eq('user_id', userId)
  }
}

/**
 * Instancia singleton
 */
let handoffManagerInstance: HandoffManager | null = null

export function getHandoffManager(): HandoffManager {
  if (!handoffManagerInstance) {
    handoffManagerInstance = new HandoffManager()
  }
  return handoffManagerInstance
}












