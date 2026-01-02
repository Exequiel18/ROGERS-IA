/**
 * Validador RG 4291 - Facturación Electrónica
 */

import { createClient } from '@/lib/supabase/server'
import type { RG4291Validation } from '@/types/afip'

/**
 * Valida facturación electrónica según RG 4291
 */
export async function validateRG4291(userId: string): Promise<RG4291Validation> {
  const supabase = await createClient()
  const errores: string[] = []

  // Obtener datos del usuario
  const { data: user } = await supabase
    .from('users')
    .select('cuit, domicilio_fiscal')
    .eq('id', userId)
    .single()

  if (!user || !user.cuit) {
    return {
      facturacion_electronica_habilitada: false,
      errores: ['Usuario sin CUIT configurado'],
    }
  }

  // Verificar que tenga domicilio fiscal
  if (!user.domicilio_fiscal) {
    errores.push('Domicilio fiscal no configurado')
  }

  // TODO: Integración con Web Service AFIP para verificar:
  // - Si tiene facturación electrónica habilitada
  // - Punto de venta configurado
  // - Última factura emitida

  // Por ahora, validación básica
  const facturacionHabilitada = !!user.domicilio_fiscal && errores.length === 0

  return {
    facturacion_electronica_habilitada: facturacionHabilitada,
    punto_venta: 1, // Placeholder
    ultima_factura: new Date().toISOString(), // Placeholder
    errores,
  }
}














