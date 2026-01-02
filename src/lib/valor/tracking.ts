/**
 * Tracking de Unidades de Valor
 * Registra señas, turnos confirmados y ventas completas
 */

import { createClient } from '@/lib/supabase/server'
import type { ValorTracking, TipoValor, EstadoValor } from '@/types/valor'

export interface CreateValorTrackingParams {
  userId: string
  clientId?: string
  tipo: TipoValor
  monto: number
  moneda?: 'ARS'
  metodoPago?: string
  mercadoPagoPreferenceId?: string
  mercadoPagoPaymentId?: string
  linkPago?: string
  fechaTurno?: Date
  notas?: string
  metadata?: Record<string, unknown>
}

/**
 * Crea un registro de Unidad de Valor
 */
export async function createValorTracking(
  params: CreateValorTrackingParams
): Promise<ValorTracking> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('valor_tracking')
    .insert({
      user_id: params.userId,
      client_id: params.clientId,
      tipo: params.tipo,
      monto: params.monto,
      moneda: params.moneda || 'ARS',
      estado: 'pendiente',
      metodo_pago: params.metodoPago,
      mercado_pago_preference_id: params.mercadoPagoPreferenceId,
      mercado_pago_payment_id: params.mercadoPagoPaymentId,
      link_pago: params.linkPago,
      fecha_turno: params.fechaTurno?.toISOString(),
      notas: params.notas,
      metadata: params.metadata || {},
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Error creando tracking de valor: ${error.message}`)
  }

  return mapToValorTracking(data)
}

/**
 * Actualiza el estado de un tracking de valor
 */
export async function updateValorTrackingEstado(
  trackingId: string,
  estado: EstadoValor,
  metadata?: Record<string, unknown>
): Promise<ValorTracking> {
  const supabase = await createClient()

  const updateData: any = {
    estado,
    updated_at: new Date().toISOString(),
  }

  if (metadata) {
    updateData.metadata = metadata
  }

  const { data, error } = await supabase
    .from('valor_tracking')
    .update(updateData)
    .eq('id', trackingId)
    .select()
    .single()

  if (error) {
    throw new Error(`Error actualizando tracking: ${error.message}`)
  }

  return mapToValorTracking(data)
}

/**
 * Obtiene tracking de valor por ID
 */
export async function getValorTrackingById(
  trackingId: string
): Promise<ValorTracking | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('valor_tracking')
    .select('*')
    .eq('id', trackingId)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      return null
    }
    throw new Error(`Error obteniendo tracking: ${error.message}`)
  }

  return mapToValorTracking(data)
}

/**
 * Obtiene todas las unidades de valor de un usuario
 */
export async function getValorTrackingByUser(
  userId: string,
  options: {
    tipo?: TipoValor
    estado?: EstadoValor
    limit?: number
    offset?: number
  } = {}
): Promise<ValorTracking[]> {
  const supabase = await createClient()

  let query = supabase
    .from('valor_tracking')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (options.tipo) {
    query = query.eq('tipo', options.tipo)
  }

  if (options.estado) {
    query = query.eq('estado', options.estado)
  }

  if (options.limit) {
    query = query.limit(options.limit)
  }

  if (options.offset) {
    query = query.range(options.offset, options.offset + (options.limit || 50) - 1)
  }

  const { data, error } = await query

  if (error) {
    throw new Error(`Error obteniendo tracking: ${error.message}`)
  }

  return (data || []).map(mapToValorTracking)
}

/**
 * Calcula métricas de valor para un usuario
 */
export async function getValorMetrics(userId: string): Promise<{
  totalVentas: number
  totalSeñas: number
  totalTurnos: number
  montoTotalARS: number
  montoPendienteARS: number
  montoCompletadoARS: number
}> {
  const allTracking = await getValorTrackingByUser(userId)

  const totalVentas = allTracking.filter(t => t.tipo === 'venta_completa').length
  const totalSeñas = allTracking.filter(t => t.tipo === 'seña').length
  const totalTurnos = allTracking.filter(t => t.tipo === 'turno_confirmado').length

  const montoTotalARS = allTracking.reduce((sum, t) => sum + t.monto, 0)
  const montoPendienteARS = allTracking
    .filter(t => t.estado === 'pendiente' || t.estado === 'confirmado')
    .reduce((sum, t) => sum + t.monto, 0)
  const montoCompletadoARS = allTracking
    .filter(t => t.estado === 'completado')
    .reduce((sum, t) => sum + t.monto, 0)

  return {
    totalVentas,
    totalSeñas,
    totalTurnos,
    montoTotalARS,
    montoPendienteARS,
    montoCompletadoARS,
  }
}

/**
 * Mapea datos de Supabase a ValorTracking
 */
function mapToValorTracking(data: any): ValorTracking {
  return {
    id: data.id,
    user_id: data.user_id,
    client_id: data.client_id,
    tipo: data.tipo,
    monto: parseFloat(data.monto),
    moneda: data.moneda,
    estado: data.estado,
    metodo_pago: data.metodo_pago,
    mercado_pago_preference_id: data.mercado_pago_preference_id,
    mercado_pago_payment_id: data.mercado_pago_payment_id,
    link_pago: data.link_pago,
    fecha_turno: data.fecha_turno,
    notas: data.notas,
    metadata: data.metadata || {},
    created_at: data.created_at,
    updated_at: data.updated_at,
  }
}














