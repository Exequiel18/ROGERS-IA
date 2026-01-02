/**
 * Acciones del Agente Operador (WhatsApp)
 * Conecta con WhatsApp Business API para enviar mensajes reales
 * Usa RAG para responder y gestiona handoff humano
 */

import { createWhatsAppClient } from '@/lib/whatsapp/business-client'
import { getContextEngine } from '@/lib/ai/context-engine'
// Hand-off ahora se maneja con HandoffManager
import { createClient } from '@/lib/supabase/server'

export interface WhatsAppMessage {
  from: string
  message: string
  messageId: string
  timestamp: string
}

export interface OperatorResponse {
  sent: boolean
  messageId?: string
  requiresHandoff: boolean
  handoffExecuted?: boolean
  contextUsed: string[]
  response: string
}

/**
 * Agente Operador - Procesa mensajes WhatsApp usando RAG
 */
export class WhatsAppOperator {
  private whatsappClient = createWhatsAppClient()
  private contextEngine = getContextEngine()

  /**
   * Procesa un mensaje recibido y responde usando RAG
   */
  async processMessage(
    userId: string,
    clientId: string,
    message: WhatsAppMessage
  ): Promise<OperatorResponse> {
    const supabase = await createClient()

    try {
      // 1. Obtener historial de conversación
      const conversationHistory = await this.getConversationHistory(clientId)

      // 2. Obtener contexto usando RAG
      const context = await this.contextEngine.buildFullContext(
        message.message,
        userId,
        conversationHistory
      )

      // 3. Generar respuesta usando el contexto
      // Aviso de transparencia (Ley de IA 2025 - Riesgo Limitado)
      const transparencyNotice = '🤖 Estás interactuando con ROGERS IA, un sistema de automatización asistido por inteligencia artificial. Si necesitás hablar con un humano, escribí "hablar con humano".'
      
      // Generar respuesta con contexto RAG
      const response = await this.generateResponse(context, message.message)
      
      // Agregar aviso de transparencia al inicio (solo en primer mensaje)
      const conversationCount = conversations?.length || 0
      const finalResponse = conversationCount === 0 
        ? `${transparencyNotice}\n\n${response}`
        : response

      // 4. Detectar si requiere handoff (usando nuevo sistema)
      const { getHandoffManager } = await import('@/lib/services/handoff-manager')
      const handoffManager = getHandoffManager()
      const handoffCheck = await handoffManager.detectHandoffRequired(
        userId,
        clientId,
        message.message
      )

      let handoffExecuted = false
      if (handoffCheck.required) {
        await handoffManager.createHandoffRequest({
          userId,
          clientId,
          conversationId: message.messageId,
          reason: handoffCheck.reason || 'solicitud_cliente',
          priority: handoffCheck.priority || 'medium',
          description: `Hand-off requerido: ${message.message}`,
        })
        handoffExecuted = true
      }

      // 5. Enviar respuesta por WhatsApp
      const sent = await this.sendWhatsAppMessage(message.from, response)

      // 6. Registrar en agent_logs
      await supabase.from('agent_logs').insert({
        user_id: userId,
        client_id: clientId,
        conversacion_id: message.messageId,
        tipo_evento: 'mensaje',
        mensaje_usuario: message.message,
        respuesta_agente: response,
        contexto_usado: context.contextUsed,
        intencion_detectada: handoffTrigger?.tipo || undefined,
        requiere_handoff: handoffTrigger !== null,
        razon_handoff: handoffTrigger?.razon,
        metadata: {
          messageId: message.messageId,
          timestamp: message.timestamp,
        },
      })

      return {
        sent,
        requiresHandoff: handoffTrigger !== null,
        handoffExecuted,
        contextUsed: context.contextUsed,
        response,
      }
    } catch (error: any) {
      console.error('Error procesando mensaje WhatsApp:', error)
      throw error
    }
  }

  /**
   * Envía un mensaje por WhatsApp Business API
   */
  async sendWhatsAppMessage(to: string, message: string): Promise<boolean> {
    try {
      await this.whatsappClient.sendTextMessage(to, message)
      return true
    } catch (error) {
      console.error('Error enviando mensaje WhatsApp:', error)
      return false
    }
  }

  /**
   * Envía una plantilla oficial de WhatsApp
   */
  async sendTemplate(
    to: string,
    templateName: string,
    parameters: string[]
  ): Promise<boolean> {
    try {
      const accessToken = process.env.WHATSAPP_ACCESS_TOKEN
      const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID

      if (!accessToken || !phoneNumberId) {
        console.warn('WhatsApp credentials no configuradas, usando mensaje de texto')
        const message = `[Template: ${templateName}] ${parameters.join(', ')}`
        return await this.sendWhatsAppMessage(to, message)
      }

      // Enviar plantilla oficial de WhatsApp Business API
      const response = await fetch(
        `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: to,
            type: 'template',
            template: {
              name: templateName,
              language: {
                code: 'es_AR',
              },
              components: parameters.map((param, index) => ({
                type: 'body',
                parameters: [
                  {
                    type: 'text',
                    text: param,
                  },
                ],
              })),
            },
          }),
        }
      )

      const data = await response.json()
      return data.messages?.[0]?.id ? true : false
    } catch (error) {
      console.error('Error enviando plantilla WhatsApp:', error)
      // Fallback a mensaje de texto
      const message = `[Template: ${templateName}] ${parameters.join(', ')}`
      return await this.sendWhatsAppMessage(to, message)
    }
  }

  /**
   * Obtiene historial de conversación desde agent_logs
   */
  private async getConversationHistory(
    clientId: string
  ): Promise<
    Array<{
      role: 'user' | 'assistant'
      content: string
      timestamp: string
    }>
  > {
    const supabase = await createClient()

    const { data: logs } = await supabase
      .from('agent_logs')
      .select('mensaje_usuario, respuesta_agente, created_at')
      .eq('client_id', clientId)
      .order('created_at', { ascending: false })
      .limit(10)

    if (!logs) {
      return []
    }

    const history: Array<{
      role: 'user' | 'assistant'
      content: string
      timestamp: string
    }> = []

    for (const log of logs.reverse()) {
      if (log.mensaje_usuario) {
        history.push({
          role: 'user',
          content: log.mensaje_usuario,
          timestamp: log.created_at,
        })
      }
      if (log.respuesta_agente) {
        history.push({
          role: 'assistant',
          content: log.respuesta_agente,
          timestamp: log.created_at,
        })
      }
    }

    return history
  }

  /**
   * Genera respuesta usando contexto RAG
   * MEJORADO: Service-as-a-Software - No responde preguntas, cierra ventas
   * Integrado con OpenAI para respuestas en español argentino
   */
  private async generateResponse(
    context: {
      systemPrompt: string
      userPrompt: string
      contextUsed: string[]
    },
    userMessage: string
  ): Promise<string> {
    // Si no hay API key de OpenAI, usar respuesta básica
    if (!process.env.OPENAI_API_KEY) {
      return `Hola! Basado en el contexto de tu negocio, puedo ayudarte con: ${userMessage}. 
      
He usado ${context.contextUsed.length} elementos de conocimiento para darte esta respuesta precisa.

Para respuestas más inteligentes, configura OPENAI_API_KEY en las variables de entorno.`
    }

    try {
      // Llamar a OpenAI API con prompt mejorado (Service-as-a-Software)
      const enhancedSystemPrompt = context.systemPrompt + 
        '\n\nIMPORTANTE: ' +
        '1. Responde siempre en español argentino, usando "vos" en lugar de "tú". ' +
        '2. Sé profesional pero cercano. ' +
        '3. NO solo respondas preguntas. Tu objetivo es CERRAR VENTAS. ' +
        '4. Si detectas intención de compra, presiona para el cierre inmediato. ' +
        '5. ROGERS IA no es un bot que responde. Es un operador que genera Unidades de Valor. ' +
        '6. Alinea tu respuesta con el objetivo de generar ventas, turnos o señas.'

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini', // Modelo económico pero efectivo
          messages: [
            {
              role: 'system',
              content: enhancedSystemPrompt,
            },
            {
              role: 'user',
              content: context.userPrompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 500,
        }),
      })

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`)
      }

      const data = await response.json()
      return data.choices[0]?.message?.content || 
        `Basado en el contexto de tu negocio, puedo ayudarte con: ${userMessage}.`
    } catch (error: any) {
      console.error('Error generando respuesta con OpenAI:', error)
      // Fallback a respuesta básica
      return `Hola! Basado en el contexto de tu negocio, puedo ayudarte con: ${userMessage}. 
      
He usado ${context.contextUsed.length} elementos de conocimiento para darte esta respuesta precisa.`
    }
  }
}

/**
 * Instancia singleton del operador WhatsApp
 */
let whatsappOperatorInstance: WhatsAppOperator | null = null

export function getWhatsAppOperator(): WhatsAppOperator {
  if (!whatsappOperatorInstance) {
    whatsappOperatorInstance = new WhatsAppOperator()
  }
  return whatsappOperatorInstance
}


