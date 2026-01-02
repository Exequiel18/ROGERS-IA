/**
 * Tipos TypeScript para AFIP/ARCA Compliance
 */

export type TipoValidacionAFIP = 'RG_4290' | 'RG_4291' | 'RG_4292' | 'RG_4280' | 'domicilio_fiscal'
export type EstadoCompliance = 'pendiente' | 'validado' | 'error' | 'requiere_accion'

export interface AFIPComplianceRecord {
  id: string
  user_id: string
  tipo_validacion: TipoValidacionAFIP
  estado: EstadoCompliance
  resultado: Record<string, unknown>
  fecha_validacion?: string
  proxima_revision?: string
  notas?: string
  created_at: string
  updated_at: string
}

export interface RG4290Validation {
  cuit_valido: boolean
  condicion_iva?: string
  actividad_principal?: string
  errores: string[]
}

export interface RG4291Validation {
  facturacion_electronica_habilitada: boolean
  punto_venta?: number
  ultima_factura?: string
  errores: string[]
}

export interface RG4292Validation {
  domicilio_fiscal_actualizado: boolean
  fecha_ultima_actualizacion?: string
  errores: string[]
}

export interface RG4280Validation {
  domicilio_fiscal_electronico_configurado: boolean
  email_dfe?: string
  fecha_configuracion?: string
  errores: string[]
}














