/**
 * Tipos TypeScript para Unidades de Valor
 */

export type TipoValor = 'seña' | 'turno_confirmado' | 'venta_completa'
export type EstadoValor = 'pendiente' | 'confirmado' | 'completado' | 'cancelado' | 'reembolsado'

export interface ValorTracking {
  id: string
  user_id: string
  client_id?: string
  tipo: TipoValor
  monto: number
  moneda: 'ARS'
  estado: EstadoValor
  metodo_pago?: string
  mercado_pago_preference_id?: string
  mercado_pago_payment_id?: string
  link_pago?: string
  fecha_turno?: string
  notas?: string
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface SeñaTracking extends ValorTracking {
  tipo: 'seña'
}

export interface TurnoTracking extends ValorTracking {
  tipo: 'turno_confirmado'
  fecha_turno: string
}

export interface VentaTracking extends ValorTracking {
  tipo: 'venta_completa'
}

export interface PaymentLinkRequest {
  monto: number
  descripcion: string
  client_id?: string
  metadata?: Record<string, unknown>
  fecha_expiracion?: string
}

export interface PaymentLinkResponse {
  preference_id: string
  link_pago: string
  qr_code?: string
  expires_at: string
}














