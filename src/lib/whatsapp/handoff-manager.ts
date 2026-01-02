// src/lib/whatsapp/handoff-manager.ts
import { createClient } from '@/lib/supabase/server'

const WHATSAPP_BUSINESS_API = 'https://graph.facebook.com/v18.0'
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID!
const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN!

/**
 * Gestor de handoff humano para WhatsApp
 * Detecta frustración y escala a operador humano
 */
export class HandoffManager {
    /**
     * Detectar si se requiere handoff basado en sentiment
     * @param conversationId - ID de la conversación
     * @param message - Mensaje del usuario
     * @param sentimentScore - Score de sentiment (0-1, donde 0 es negativo)
     * @returns Si requiere handoff y razón
     */
    async detectHandoffRequired(
        conversationId: string,
        message: string,
        sentimentScore: number
    ): Promise<HandoffDetection> {
        // Regla 1: Sentiment muy negativo (frustración)
        if (sentimentScore < 0.3) {
            return {
                requiresHandoff: true,
                reason: 'Usuario frustrado detectado',
                priority: 'high',
                context: {
                    sentiment_score: sentimentScore,
                    trigger: 'low_sentiment',
                },
            }
        }

        // Regla 2: Palabras clave de escalación
        const escalationKeywords = [
            'hablar con alguien',
            'quiero hablar',
            'operador',
            'persona real',
            'no entiendo',
            'no funciona',
            'ayuda urgente',
        ]

        const hasEscalationKeyword = escalationKeywords.some(keyword =>
            message.toLowerCase().includes(keyword)
        )

        if (hasEscalationKeyword) {
            return {
                requiresHandoff: true,
                reason: 'Usuario solicitó atención humana',
                priority: 'medium',
                context: {
                    trigger: 'escalation_keyword',
                },
            }
        }

        // Regla 3: Mensajes sin respuesta (IA no puede ayudar)
        const missedMessages = await this.getMissedMessagesCount(conversationId)
        if (missedMessages > 3) {
            return {
                requiresHandoff: true,
                reason: 'IA no puede responder (>3 mensajes sin respuesta)',
                priority: 'high',
                context: {
                    missed_messages: missedMessages,
                    trigger: 'missed_messages',
                },
            }
        }

        // Regla 4: Oportunidad de alto valor
        const isHighValue = await this.isHighValueOpportunity(conversationId)
        if (isHighValue) {
            return {
                requiresHandoff: true,
                reason: 'Oportunidad alto valor detectada',
                priority: 'critical',
                context: {
                    trigger: 'high_value',
                },
            }
        }

        return {
            requiresHandoff: false,
            reason: null,
            priority: null,
            context: {},
        }
    }

    /**
     * Notificar al dueño por WhatsApp sobre handoff requerido
     * @param detection - Resultado de detección de handoff
     * @param conversationId - ID de la conversación
     * @param clientPhone - Teléfono del cliente
     */
    async notifyOwner(
        detection: HandoffDetection,
        conversationId: string,
        clientPhone: string
    ): Promise<void> {
        const supabase = await createClient()

        // 1. Obtener contexto consolidado de la conversación
        const { data: conversation } = await supabase
            .from('conversaciones')
            .select('*')
            .eq('id', conversationId)
            .order('created_at', { ascending: false })
            .limit(5)

        // 2. Obtener datos del cliente
        const { data: client } = await supabase
            .from('clients')
            .select('nombre, score_calificacion')
            .eq('telefono', clientPhone)
            .single()

        // 3. Construir mensaje de alerta
        const priorityEmoji = {
            critical: '🚨',
            high: '⚠️',
            medium: '⚡',
        }[detection.priority || 'medium']

        const alertMessage = `${priorityEmoji} *INTERVENCIÓN NECESARIA*

*Razón:* ${detection.reason}
*Cliente:* ${client?.nombre || 'Desconocido'}
*Teléfono:* ${clientPhone}
*Score:* ${client?.score_calificacion || 0}%

*Últimos mensajes:*
${conversation?.map(msg => `- ${msg.mensaje_usuario}`).join('\n') || 'Sin historial'}

*Acción requerida:* Responder manualmente al cliente
*Link:* https://wa.me/${clientPhone.replace('+', '')}`

        // 4. Enviar alerta al dueño (número configurado en env)
        const ownerPhone = process.env.OWNER_WHATSAPP_NUMBER!

        await this.sendWhatsAppMessage(ownerPhone, alertMessage)

        // 5. Registrar handoff en agent_logs
        await supabase.from('agent_logs').insert({
            tipo_evento: 'handoff_required',
            conversacion_id: conversationId,
            metadata: {
                detection,
                client_phone: clientPhone,
                notified_at: new Date().toISOString(),
            },
        })

        console.log(`[Handoff] Owner notified - Reason: ${detection.reason}`)
    }

    /**
     * Pausar IA para una conversación
     * @param conversationId - ID de la conversación
     */
    async pauseAI(conversationId: string): Promise<void> {
        const supabase = await createClient()

        await supabase
            .from('conversaciones')
            .update({
                ai_paused: true,
                paused_at: new Date().toISOString(),
            })
            .eq('id', conversationId)

        console.log(`[Handoff] AI paused for conversation ${conversationId}`)
    }

    /**
     * Reanudar IA para una conversación
     * @param conversationId - ID de la conversación
     */
    async resumeAI(conversationId: string): Promise<void> {
        const supabase = await createClient()

        await supabase
            .from('conversaciones')
            .update({
                ai_paused: false,
                paused_at: null,
            })
            .eq('id', conversationId)

        console.log(`[Handoff] AI resumed for conversation ${conversationId}`)
    }

    /**
     * Enviar mensaje por WhatsApp Business API
     */
    private async sendWhatsAppMessage(to: string, message: string): Promise<void> {
        try {
            const response = await fetch(
                `${WHATSAPP_BUSINESS_API}/${PHONE_NUMBER_ID}/messages`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${ACCESS_TOKEN}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        messaging_product: 'whatsapp',
                        to: to.replace('+', ''),
                        type: 'text',
                        text: {
                            body: message,
                        },
                    }),
                }
            )

            if (!response.ok) {
                throw new Error(`WhatsApp API error: ${response.statusText}`)
            }

            console.log(`[WhatsApp] Message sent to ${to}`)
        } catch (error) {
            console.error('[WhatsApp] Failed to send message:', error)
            throw error
        }
    }

    /**
     * Obtener cantidad de mensajes sin respuesta
     */
    private async getMissedMessagesCount(conversationId: string): Promise<number> {
        const supabase = await createClient()

        const { count } = await supabase
            .from('agent_logs')
            .select('*', { count: 'exact', head: true })
            .eq('conversacion_id', conversationId)
            .is('respuesta_agente', null)

        return count || 0
    }

    /**
     * Verificar si es oportunidad de alto valor
     */
    private async isHighValueOpportunity(conversationId: string): Promise<boolean> {
        const supabase = await createClient()

        const { data: conversation } = await supabase
            .from('conversaciones')
            .select('client_id')
            .eq('id', conversationId)
            .single()

        if (!conversation?.client_id) return false

        const { data: client } = await supabase
            .from('clients')
            .select('score_calificacion')
            .eq('id', conversation.client_id)
            .single()

        // Alto valor: scoring > 85%
        return (client?.score_calificacion || 0) > 85
    }
}

// Tipos
export interface HandoffDetection {
    requiresHandoff: boolean
    reason: string | null
    priority: 'critical' | 'high' | 'medium' | null
    context: Record<string, unknown>
}

// Singleton instance
export const handoffManager = new HandoffManager()
