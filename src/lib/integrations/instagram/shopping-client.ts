/**
 * Cliente de Instagram Shopping
 * Motor de descubrimiento - Traspaso automático a WhatsApp
 */

import { createClient } from '@/lib/supabase/server'

export interface InstagramMessage {
  from: string
  message: string
  messageId: string
  timestamp: string
  storySticker?: {
    type: 'link'
    url: string
  }
}

export interface InstagramLead {
  instagramId: string
  username: string
  userId: string
  clientId?: string
  source: 'dm' | 'story_sticker' | 'comment'
  metadata?: Record<string, unknown>
}

/**
 * Cliente de Instagram Shopping
 */
export class InstagramShoppingClient {
  /**
   * Procesa mensaje directo de Instagram
   */
  async processDirectMessage(message: InstagramMessage, userId: string): Promise<{
    leadCreated: boolean
    clientId?: string
    transferredToWhatsApp: boolean
  }> {
    const supabase = await createClient()

    // 1. Buscar o crear cliente
    let { data: client } = await supabase
      .from('clients')
      .select('id, whatsapp')
      .eq('user_id', userId)
      .eq('email', message.from)
      .single()

    if (!client) {
      // Crear nuevo lead desde Instagram
      const { data: newClient } = await supabase
        .from('clients')
        .insert({
          user_id: userId,
          nombre: message.from,
          email: message.from,
          fuente_lead: 'instagram',
          metadata: {
            instagram_id: message.from,
            source: 'dm',
            message_id: message.messageId,
          },
        })
        .select('id')
        .single()

      client = newClient
    }

    if (!client) {
      return {
        leadCreated: false,
        transferredToWhatsApp: false,
      }
    }

    // 2. Registrar interacción
    await supabase.from('agent_logs').insert({
      user_id: userId,
      client_id: client.id,
      tipo_evento: 'mensaje',
      mensaje_usuario: message.message,
      metadata: {
        source: 'instagram',
        message_id: message.messageId,
        instagram_id: message.from,
      },
    })

    // 3. Si tiene WhatsApp, transferir automáticamente
    let transferredToWhatsApp = false
    if (client.whatsapp) {
      const { getWhatsAppOperator } = await import('@/lib/agents/actions/whatsapp-operator')
      const whatsapp = getWhatsAppOperator()

      const transferMessage = `Hola! 👋\n\nRecibí tu mensaje en Instagram. Para darte una mejor atención, continuemos la conversación por WhatsApp.\n\n¿Te parece bien?`

      await whatsapp.sendWhatsAppMessage(client.whatsapp, transferMessage)
      transferredToWhatsApp = true
    }

    return {
      leadCreated: true,
      clientId: client.id,
      transferredToWhatsApp,
    }
  }

  /**
   * Procesa sticker de enlace en historia
   */
  async processStorySticker(
    sticker: { url: string; userId: string },
    instagramUserId: string
  ): Promise<{
    leadCreated: boolean
    clientId?: string
  }> {
    const supabase = await createClient()

    // Extraer parámetros de la URL del sticker
    const url = new URL(sticker.url)
    const leadId = url.searchParams.get('lead_id') || url.searchParams.get('ref')

    // Crear lead desde sticker
    const { data: client } = await supabase
      .from('clients')
      .insert({
        user_id: sticker.userId,
        nombre: `Instagram User ${instagramUserId.slice(0, 8)}`,
        fuente_lead: 'instagram_story',
        metadata: {
          instagram_id: instagramUserId,
          source: 'story_sticker',
          sticker_url: sticker.url,
          lead_id: leadId,
        },
      })
      .select('id')
      .single()

    if (client) {
      // Registrar en logs
      await supabase.from('agent_logs').insert({
        user_id: sticker.userId,
        client_id: client.id,
        tipo_evento: 'lead_captured',
        metadata: {
          source: 'instagram_story',
          sticker_url: sticker.url,
        },
      })
    }

    return {
      leadCreated: !!client,
      clientId: client?.id,
    }
  }

  /**
   * Genera sticker de enlace para historia
   */
  generateStoryLinkSticker(leadId: string, baseUrl: string): string {
    return `${baseUrl}/instagram/lead?ref=${leadId}&source=story`
  }
}

/**
 * Instancia singleton
 */
let instagramClientInstance: InstagramShoppingClient | null = null

export function getInstagramShoppingClient(): InstagramShoppingClient {
  if (!instagramClientInstance) {
    instagramClientInstance = new InstagramShoppingClient()
  }
  return instagramClientInstance
}












