/**
 * Cliente Mercado Pago Checkout API
 * Genera links de pago automáticamente cuando se detecta intención de compra
 */

import type { PaymentLinkRequest, PaymentLinkResponse } from '@/types/valor'

const MERCADOPAGO_API_BASE = 'https://api.mercadopago.com'

export interface MercadoPagoConfig {
  accessToken: string
  publicKey?: string
}

/**
 * Cliente para interactuar con Mercado Pago Checkout API
 */
export class MercadoPagoCheckoutClient {
  private accessToken: string
  private publicKey?: string

  constructor(config: MercadoPagoConfig) {
    this.accessToken = config.accessToken
    this.publicKey = config.publicKey
  }

  /**
   * Crea una preferencia de pago (Checkout Pro)
   * Genera un link de pago que el cliente puede usar
   */
  async createPaymentLink(
    request: PaymentLinkRequest
  ): Promise<PaymentLinkResponse> {
    const url = `${MERCADOPAGO_API_BASE}/checkout/preferences`

    const preferenceData = {
      items: [
        {
          title: request.descripcion,
          quantity: 1,
          unit_price: request.monto,
          currency_id: 'ARS',
        },
      ],
      back_urls: {
        success: `${process.env.NEXT_PUBLIC_APP_URL}/pago/exito`,
        failure: `${process.env.NEXT_PUBLIC_APP_URL}/pago/error`,
        pending: `${process.env.NEXT_PUBLIC_APP_URL}/pago/pendiente`,
      },
      auto_return: 'approved',
      external_reference: request.client_id || undefined,
      metadata: request.metadata || {},
      expires: request.fecha_expiracion
        ? new Date(request.fecha_expiracion).toISOString()
        : undefined,
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(preferenceData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(
          `Mercado Pago API error: ${error.message || 'Unknown error'}`
        )
      }

      const data = await response.json()

      return {
        preference_id: data.id,
        link_pago: data.init_point || data.sandbox_init_point,
        qr_code: data.qr_code,
        expires_at: data.expiration_date_from || new Date().toISOString(),
      }
    } catch (error) {
      console.error('Error creando link de pago:', error)
      throw error
    }
  }

  /**
   * Crea una preferencia de pago (Raw API)
   * Usado por el MCP Server para máxima flexibilidad
   */
  async createPreference(data: any): Promise<any> {
    const url = `${MERCADOPAGO_API_BASE}/checkout/preferences`

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(
          `Mercado Pago API error: ${error.message || 'Unknown error'}`
        )
      }

      return await response.json()
    } catch (error) {
      console.error('Error creando preferencia:', error)
      throw error
    }
  }


  /**
   * Obtiene información de un pago por ID
   */
  async getPayment(paymentId: string): Promise<any> {
    const url = `${MERCADOPAGO_API_BASE}/v1/payments/${paymentId}`

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(
          `Mercado Pago API error: ${error.message || 'Unknown error'}`
        )
      }

      return await response.json()
    } catch (error) {
      console.error('Error obteniendo pago:', error)
      throw error
    }
  }

  /**
   * Verifica el estado de un pago
   */
  async verifyPaymentStatus(paymentId: string): Promise<{
    status: string
    approved: boolean
    amount: number
    currency: string
  }> {
    const payment = await this.getPayment(paymentId)

    return {
      status: payment.status,
      approved: payment.status === 'approved',
      amount: payment.transaction_amount,
      currency: payment.currency_id,
    }
  }
}

/**
 * Factory function para crear cliente Mercado Pago
 */
export function createMercadoPagoClient(): MercadoPagoCheckoutClient {
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN

  if (!accessToken) {
    throw new Error(
      'MERCADOPAGO_ACCESS_TOKEN no configurada en variables de entorno'
    )
  }

  const publicKey = process.env.MERCADOPAGO_PUBLIC_KEY

  return new MercadoPagoCheckoutClient({
    accessToken,
    publicKey,
  })
}














