/**
 * Cliente WhatsApp Business API
 * Integración vía Meta Tech Provider
 */

export interface WhatsAppConfig {
  accessToken: string
  phoneNumberId: string
  businessAccountId: string
}

export interface WhatsAppMessage {
  to: string
  type: 'text' | 'template'
  text?: string
  template?: {
    name: string
    language: {
      code: string
    }
    components?: any[]
  }
}

export class WhatsAppBusinessClient {
  private accessToken: string
  private phoneNumberId: string
  private businessAccountId: string
  private apiUrl = 'https://graph.facebook.com/v18.0'

  constructor(config: WhatsAppConfig) {
    this.accessToken = config.accessToken
    this.phoneNumberId = config.phoneNumberId
    this.businessAccountId = config.businessAccountId
  }

  /**
   * Envía un mensaje de texto
   */
  async sendTextMessage(to: string, message: string): Promise<any> {
    const url = `${this.apiUrl}/${this.phoneNumberId}/messages`

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to,
          type: 'text',
          text: {
            body: message,
          },
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`WhatsApp API error: ${error.error?.message || 'Unknown error'}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error enviando mensaje WhatsApp:', error)
      throw error
    }
  }

  /**
   * Envía una alerta crítica al dueño
   */
  async sendCriticalAlert(
    ownerPhone: string,
    message: string,
    metadata?: Record<string, unknown>
  ): Promise<any> {
    const alertMessage = `🚨 ALERTA CRÍTICA ROGERS IA\n\n${message}\n\n${JSON.stringify(metadata, null, 2)}`

    return this.sendTextMessage(ownerPhone, alertMessage)
  }
}

export function createWhatsAppClient(): WhatsAppBusinessClient {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID
  const businessAccountId = process.env.WHATSAPP_BUSINESS_ACCOUNT_ID

  if (!accessToken || !phoneNumberId || !businessAccountId) {
    throw new Error('WhatsApp credentials no configuradas')
  }

  return new WhatsAppBusinessClient({
    accessToken,
    phoneNumberId,
    businessAccountId,
  })
}














