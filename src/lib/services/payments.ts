/**
 * Servicio de Pagos por Unidades de Valor
 * Integración con Mercado Pago para cobro por resultados
 * Service-as-a-Software (2026 Logic)
 */

import { generatePaymentLink, generateSeñaLink, generateVentaLink } from '@/lib/mercadopago/payment-link-generator'
import { createValueUnit } from '@/lib/valor/outcome-based-pricing'
import { createClient } from '@/lib/supabase/server'
import type { ValueUnit } from '@/lib/valor/outcome-based-pricing'

export interface PaymentForValueUnitParams {
  userId: string
  clientId: string
  valueUnitType: 'turno_confirmado' | 'seña_cobrada' | 'lead_calificado'
  amount: number // ARS
  description: string
  metadata?: Record<string, unknown>
}

export interface PaymentForValueUnitResult {
  valueUnit: ValueUnit
  paymentLink: string
  preferenceId: string
  trackingId: string
  expiresAt?: string
}

/**
 * Emite link de pago vinculado a una Unidad de Valor
 */
export async function emitPaymentForValueUnit(
  params: PaymentForValueUnitParams
): Promise<PaymentForValueUnitResult> {
  const supabase = await createClient()

  // 1. Crear Unidad de Valor
  const valueUnit = createValueUnit(
    params.clientId,
    params.valueUnitType,
    params.amount
  )

  // 2. Determinar tipo de pago según Unidad de Valor
  const paymentType = params.valueUnitType === 'seña_cobrada' ? 'seña' : 'venta_completa'
  const paymentDescription = params.description || 
    (params.valueUnitType === 'seña_cobrada' 
      ? `Seña - ${valueUnit.id}` 
      : params.valueUnitType === 'turno_confirmado'
      ? `Turno confirmado - ${valueUnit.id}`
      : `Lead calificado - ${valueUnit.id}`)

  // 3. Generar link de pago en Mercado Pago
  let paymentResult
  if (paymentType === 'seña') {
    paymentResult = await generateSeñaLink(
      params.userId,
      params.clientId,
      params.amount,
      paymentDescription
    )
  } else {
    paymentResult = await generateVentaLink(
      params.userId,
      params.clientId,
      params.amount,
      paymentDescription
    )
  }

  // 4. Vincular Unidad de Valor con tracking de pago
  await supabase.from('valor_tracking').update({
    metadata: {
      ...params.metadata,
      value_unit_id: valueUnit.id,
      value_unit_type: params.valueUnitType,
      created_at: valueUnit.createdAt.toISOString(),
    },
  }).eq('id', paymentResult.tracking.id)

  // 5. Registrar Unidad de Valor en base de datos (si hay tabla)
  // Por ahora, la información está en valor_tracking.metadata

  return {
    valueUnit,
    paymentLink: paymentResult.paymentLink.link_pago,
    preferenceId: paymentResult.paymentLink.preference_id,
    trackingId: paymentResult.tracking.id,
    expiresAt: paymentResult.paymentLink.expires_at,
  }
}

/**
 * Obtiene Unidades de Valor pendientes de pago para un cliente
 */
export async function getPendingValueUnits(
  userId: string,
  clientId: string
): Promise<Array<{
  valueUnitId: string
  type: string
  amount: number
  status: string
  createdAt: Date
}>> {
  const supabase = await createClient()

  const { data: tracking } = await supabase
    .from('valor_tracking')
    .select('*')
    .eq('user_id', userId)
    .eq('client_id', clientId)
    .eq('estado', 'pendiente')
    .order('created_at', { ascending: false })

  if (!tracking) return []

  return tracking
    .filter((t) => t.metadata?.value_unit_id)
    .map((t) => ({
      valueUnitId: t.metadata.value_unit_id as string,
      type: t.metadata.value_unit_type as string,
      amount: Number(t.monto),
      status: t.estado,
      createdAt: new Date(t.created_at),
    }))
}

/**
 * Confirma Unidad de Valor cuando se recibe el pago
 */
export async function confirmValueUnitOnPayment(
  trackingId: string,
  paymentId: string
): Promise<{
  confirmed: boolean
  valueUnitId?: string
}> {
  const supabase = await createClient()

  // Obtener tracking
  const { data: tracking } = await supabase
    .from('valor_tracking')
    .select('*')
    .eq('id', trackingId)
    .single()

  if (!tracking || !tracking.metadata?.value_unit_id) {
    return { confirmed: false }
  }

  // Actualizar estado a completado
  await supabase.from('valor_tracking').update({
    estado: 'completado',
    mercado_pago_payment_id: paymentId,
    metadata: {
      ...tracking.metadata,
      paid_at: new Date().toISOString(),
    },
  }).eq('id', trackingId)

  return {
    confirmed: true,
    valueUnitId: tracking.metadata.value_unit_id as string,
  }
}













