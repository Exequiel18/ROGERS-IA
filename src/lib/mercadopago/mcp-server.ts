/**
 * MCP Server de Mercado Pago
 * Model Context Protocol - Acceso a API en lenguaje natural
 */

import { createMercadoPagoClient } from './checkout-client'

export interface MCPTool {
  name: string
  description: string
  parameters: Record<string, unknown>
}

export interface MCPRequest {
  tool: string
  parameters: Record<string, unknown>
}

/**
 * MCP Server para Mercado Pago
 * Permite invocar funciones de la API en lenguaje natural
 */
export class MercadoPagoMCPServer {
  private mpClient = createMercadoPagoClient()

  /**
   * Herramientas disponibles (tools)
   */
  getAvailableTools(): MCPTool[] {
    return [
      {
        name: 'create_payment_link',
        description: 'Crea un link de pago dinámico en Mercado Pago. Recibe: amount (número), description (string), currency (opcional, default ARS), metadata (opcional, objeto). Retorna: link de pago y preference_id.',
        parameters: {
          amount: { type: 'number', required: true, description: 'Monto a cobrar' },
          description: { type: 'string', required: true, description: 'Descripción del pago' },
          currency: { type: 'string', required: false, description: 'Moneda (ARS o USD)', default: 'ARS' },
          metadata: { type: 'object', required: false, description: 'Metadatos adicionales' },
        },
      },
      {
        name: 'check_payment_status',
        description: 'Verifica el estado de un pago. Recibe: payment_id (string). Retorna: estado del pago (approved, pending, rejected, etc.).',
        parameters: {
          payment_id: { type: 'string', required: true, description: 'ID del pago en Mercado Pago' },
        },
      },
      {
        name: 'get_payment_info',
        description: 'Obtiene información completa de un pago. Recibe: payment_id (string). Retorna: información completa del pago.',
        parameters: {
          payment_id: { type: 'string', required: true, description: 'ID del pago en Mercado Pago' },
        },
      },
    ]
  }

  /**
   * Ejecuta una herramienta MCP
   */
  async executeTool(request: MCPRequest): Promise<{
    success: boolean
    result?: unknown
    error?: string
  }> {
    try {
      switch (request.tool) {
        case 'create_payment_link': {
          const { amount, description, currency = 'ARS', metadata } = request.parameters

          if (!amount || !description) {
            return {
              success: false,
              error: 'amount y description son requeridos',
            }
          }

          const preference = await this.mpClient.createPreference({
            items: [
              {
                title: description,
                quantity: 1,
                unit_price: amount as number,
                currency_id: currency as string,
              },
            ],
            back_urls: {
              success: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=success`,
              failure: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=failure`,
              pending: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=pending`,
            },
            metadata: metadata as Record<string, unknown> || {},
          })

          return {
            success: true,
            result: {
              payment_link: preference.init_point || preference.sandbox_init_point || '',
              preference_id: preference.id,
              amount,
              currency,
              description,
            },
          }
        }

        case 'check_payment_status': {
          const { payment_id } = request.parameters

          if (!payment_id) {
            return {
              success: false,
              error: 'payment_id es requerido',
            }
          }

          const payment = await this.mpClient.getPayment(payment_id as string)

          return {
            success: true,
            result: {
              payment_id,
              status: payment.status,
              status_detail: payment.status_detail,
              amount: payment.transaction_amount,
              currency: payment.currency_id,
            },
          }
        }

        case 'get_payment_info': {
          const { payment_id } = request.parameters

          if (!payment_id) {
            return {
              success: false,
              error: 'payment_id es requerido',
            }
          }

          const payment = await this.mpClient.getPayment(payment_id as string)

          return {
            success: true,
            result: {
              id: payment.id,
              status: payment.status,
              status_detail: payment.status_detail,
              amount: payment.transaction_amount,
              currency: payment.currency_id,
              date_created: payment.date_created,
              date_approved: payment.date_approved,
              payer: payment.payer,
            },
          }
        }

        default:
          return {
            success: false,
            error: `Herramienta ${request.tool} no reconocida`,
          }
      }
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      }
    }
  }

  /**
   * Procesa solicitud en lenguaje natural
   * Convierte lenguaje natural a llamada de herramienta
   */
  async processNaturalLanguageRequest(
    request: string,
    context?: Record<string, unknown>
  ): Promise<{
    success: boolean
    result?: unknown
    toolUsed?: string
    error?: string
  }> {
    // Detectar intención
    const lowerRequest = request.toLowerCase()

    // Crear link de pago
    if (lowerRequest.includes('crear') && (lowerRequest.includes('pago') || lowerRequest.includes('link'))) {
      // Extraer monto y descripción del contexto o request
      const amount = context?.amount || this.extractAmount(request)
      const description = context?.description || this.extractDescription(request) || 'Pago Rogers IA'
      const currency = context?.currency || (lowerRequest.includes('usd') ? 'USD' : 'ARS')

      return this.executeTool({
        tool: 'create_payment_link',
        parameters: {
          amount,
          description,
          currency,
          metadata: context?.metadata || {},
        },
      }).then((result) => ({
        ...result,
        toolUsed: 'create_payment_link',
      }))
    }

    // Verificar estado de pago
    if (lowerRequest.includes('estado') || lowerRequest.includes('verificar')) {
      const paymentId = context?.payment_id || this.extractPaymentId(request)

      if (!paymentId) {
        return {
          success: false,
          error: 'No se pudo extraer payment_id de la solicitud',
        }
      }

      return this.executeTool({
        tool: 'check_payment_status',
        parameters: { payment_id: paymentId },
      }).then((result) => ({
        ...result,
        toolUsed: 'check_payment_status',
      }))
    }

    return {
      success: false,
      error: 'No se pudo interpretar la solicitud. Usa: crear link de pago, verificar estado de pago, etc.',
    }
  }

  /**
   * Extrae monto de texto
   */
  private extractAmount(text: string): number {
    const match = text.match(/(\d+(?:\.\d+)?)/)
    return match ? parseFloat(match[1]) : 0
  }

  /**
   * Extrae descripción de texto
   */
  private extractDescription(text: string): string {
    // Buscar después de palabras clave
    const keywords = ['para', 'de', 'descripción']
    for (const keyword of keywords) {
      const index = text.toLowerCase().indexOf(keyword)
      if (index !== -1) {
        return text.substring(index + keyword.length).trim()
      }
    }
    return 'Pago Rogers IA'
  }

  /**
   * Extrae payment_id de texto
   */
  private extractPaymentId(text: string): string | undefined {
    const match = text.match(/(\d{10,})/)
    return match ? match[1] : undefined
  }
}

/**
 * Instancia singleton
 */
let mcpServerInstance: MercadoPagoMCPServer | null = null

export function getMercadoPagoMCPServer(): MercadoPagoMCPServer {
  if (!mcpServerInstance) {
    mcpServerInstance = new MercadoPagoMCPServer()
  }
  return mcpServerInstance
}





