/**
 * Validador RG 4292 - Domicilio Fiscal
 */

import { createClient } from '@/lib/supabase/server'
import type { RG4292Validation } from '@/types/afip'

/**
 * Valida domicilio fiscal según RG 4292
 */
export async function validateRG4292(userId: string): Promise<RG4292Validation> {
  const supabase = await createClient()
  const errores: string[] = []

  // Obtener datos del usuario
  const { data: user } = await supabase
    .from('users')
    .select('domicilio_fiscal, updated_at')
    .eq('id', userId)
    .single()

  if (!user) {
    return {
      domicilio_fiscal_actualizado: false,
      errores: ['Usuario no encontrado'],
    }
  }

  // Verificar que tenga domicilio fiscal
  if (!user.domicilio_fiscal) {
    errores.push('Domicilio fiscal no configurado')
    return {
      domicilio_fiscal_actualizado: false,
      errores,
    }
  }

  // Verificar que el domicilio no sea muy antiguo (más de 1 año)
  const fechaActualizacion = user.updated_at
    ? new Date(user.updated_at)
    : null

  if (fechaActualizacion) {
    const unAnoAtras = new Date()
    unAnoAtras.setFullYear(unAnoAtras.getFullYear() - 1)

    if (fechaActualizacion < unAnoAtras) {
      errores.push('Domicilio fiscal no actualizado en más de 1 año')
    }
  }

  // TODO: Integración con Web Service AFIP para verificar
  // que el domicilio fiscal coincida con el registrado en AFIP

  return {
    domicilio_fiscal_actualizado: errores.length === 0,
    fecha_ultima_actualizacion: fechaActualizacion?.toISOString(),
    errores,
  }
}














