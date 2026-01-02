/**
 * Handler de webhooks de Mercado Pago
 * Procesa notificaciones de pagos y actualiza el tracking
 */

import { createMercadoPagoClient } from './checkout-client'
import { updateValorTrackingEstado, getValorTrackingById } from '@/lib/valor/tracking'
import type { EstadoValor } from '@/types/valor'

export interface MercadoPagoWebhookData {
  type: string
  data: {
    id: string
  }
}

/**
 * Mapea el estado de Mercado Pago a nuestro estado interno
 */
function mapMercadoPagoStatusToEstado(
  mpStatus: string
): EstadoValor {
  switch (mpStatus) {
    case 'approved':
      return 'completado'
    case 'pending':
    case 'in_process':
      return 'confirmado'
    case 'rejected':
    case 'cancelled':
      return 'cancelado'
    case 'refunded':
      return 'reembolsado'
    default:
      return 'pendiente'
  }
}

/**
 * Procesa un webhook de Mercado Pago
 */
export async function processMercadoPagoWebhook(
  webhookData: MercadoPagoWebhookData
): Promise<{
  processed: boolean
  trackingId?: string
  newEstado?: EstadoValor
}> {
  const { type, data } = webhookData

  // Solo procesamos notificaciones de pagos
  if (type !== 'payment') {
    return { processed: false }
  }

  const paymentId = data.id

  try {
    // Obtener información del pago
    const mpClient = createMercadoPagoClient()
    const payment = await mpClient.getPayment(paymentId)

    // Buscar tracking por preference_id o payment_id
    // Primero intentamos por payment_id
    let tracking = await getValorTrackingById(paymentId)

    // Si no encontramos, buscamos por preference_id en metadata
    if (!tracking && payment.preference_id) {
      // Necesitaríamos una función adicional para buscar por preference_id
      // Por ahora, asumimos que el payment_id está en el tracking
    }

    if (!tracking) {
      console.warn(`Tracking no encontrado para payment_id: ${paymentId}`)
      return { processed: false }
    }

    // Actualizar estado según el estado del pago
    const newEstado = mapMercadoPagoStatusToEstado(payment.status)

    await updateValorTrackingEstado(tracking.id, newEstado, {
      mercado_pago_status: payment.status,
      mercado_pago_status_detail: payment.status_detail,
      processed_at: new Date().toISOString(),
    })

    return {
      processed: true,
      trackingId: tracking.id,
      newEstado,
    }
  } catch (error) {
    console.error('Error procesando webhook de Mercado Pago:', error)
    throw error
  }
}

/**
 * Valida la firma del webhook de Mercado Pago
 */
export function validateMercadoPagoWebhookSignature(
  xSignature: string,
  xRequestId: string,
  dataId: string
): boolean {
  // Mercado Pago envía la firma en el header x-signature
  // La validación básica verifica que existan los headers requeridos
  // La validación completa de firma se hace en el route handler
  return !!xSignature && !!xRequestId && !!dataId
}







