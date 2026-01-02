/**
 * Monitor RG 4280 - Domicilio Fiscal Electrónico (DFE)
 */

import { createClient } from '@/lib/supabase/server'
import type { RG4280Validation } from '@/types/afip'

/**
 * Monitorea el domicilio fiscal electrónico según RG 4280
 */
export async function monitorRG4280(userId: string): Promise<RG4280Validation> {
  const supabase = await createClient()
  const errores: string[] = []

  // Obtener datos del usuario
  const { data: user } = await supabase
    .from('users')
    .select('domicilio_fiscal_electronico, email')
    .eq('id', userId)
    .single()

  if (!user) {
    return {
      domicilio_fiscal_electronico_configurado: false,
      errores: ['Usuario no encontrado'],
    }
  }

  // Verificar que tenga DFE configurado
  if (!user.domicilio_fiscal_electronico) {
    errores.push('Domicilio fiscal electrónico no configurado')
  }

  // Verificar que tenga email (necesario para DFE)
  if (!user.email) {
    errores.push('Email no configurado (requerido para DFE)')
  }

  // TODO: Integración con Web Service AFIP para verificar:
  // - Si el DFE está activo
  // - Si está recibiendo comprobantes electrónicos
  // - Estado de la configuración

  const dfeConfigurado =
    !!user.domicilio_fiscal_electronico &&
    !!user.email &&
    errores.length === 0

  return {
    domicilio_fiscal_electronico_configurado: dfeConfigurado,
    email_dfe: user.email || undefined,
    fecha_configuracion: dfeConfigurado ? new Date().toISOString() : undefined,
    errores,
  }
}














