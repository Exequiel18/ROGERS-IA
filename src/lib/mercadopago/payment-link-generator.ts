/**
 * Generador automático de links de pago
 * Se activa cuando el agente detecta intención de compra
 */

import { createMercadoPagoClient } from './checkout-client'
import { createValorTracking } from '@/lib/valor/tracking'
import type { PaymentLinkRequest, PaymentLinkResponse } from '@/types/valor'

export interface GeneratePaymentLinkParams {
  userId: string
  clientId?: string
  monto: number
  descripcion: string
  tipo: 'seña' | 'venta_completa'
  fechaExpiracion?: Date
  metadata?: Record<string, unknown>
}

/**
 * Genera un link de pago automáticamente y crea el tracking
 */
export async function generatePaymentLink(
  params: GeneratePaymentLinkParams
): Promise<{
  tracking: any
  paymentLink: PaymentLinkResponse
}> {
  const mpClient = createMercadoPagoClient()

  // Crear preferencia en Mercado Pago
  const paymentLink = await mpClient.createPaymentLink({
    monto: params.monto,
    descripcion: params.descripcion,
    client_id: params.clientId,
    fecha_expiracion: params.fechaExpiracion?.toISOString(),
    metadata: {
      ...params.metadata,
      user_id: params.userId,
      tipo: params.tipo,
    },
  })

  // Crear tracking en la base de datos
  const tracking = await createValorTracking({
    userId: params.userId,
    clientId: params.clientId,
    tipo: params.tipo,
    monto: params.monto,
    moneda: 'ARS',
    metodoPago: 'mercadopago',
    mercadoPagoPreferenceId: paymentLink.preference_id,
    linkPago: paymentLink.link_pago,
    metadata: {
      ...params.metadata,
      expires_at: paymentLink.expires_at,
    },
  })

  return {
    tracking,
    paymentLink,
  }
}

/**
 * Genera link de pago para una seña
 */
export async function generateSeñaLink(
  userId: string,
  clientId: string,
  monto: number,
  descripcion: string = 'Seña de reserva'
): Promise<{
  tracking: any
  paymentLink: PaymentLinkResponse
}> {
  return generatePaymentLink({
    userId,
    clientId,
    monto,
    descripcion,
    tipo: 'seña',
    metadata: {
      tipo_operacion: 'seña',
    },
  })
}

/**
 * Genera link de pago para una venta completa
 */
export async function generateVentaLink(
  userId: string,
  clientId: string,
  monto: number,
  descripcion: string
): Promise<{
  tracking: any
  paymentLink: PaymentLinkResponse
}> {
  return generatePaymentLink({
    userId,
    clientId,
    monto,
    descripcion,
    tipo: 'venta_completa',
    metadata: {
      tipo_operacion: 'venta_completa',
    },
  })
}














