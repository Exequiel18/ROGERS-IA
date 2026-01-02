/**
 * Validador RG 4290 - CUIT y Condición IVA
 */

import { createClient } from '@/lib/supabase/server'
import type { RG4290Validation } from '@/types/afip'

/**
 * Valida CUIT y condición IVA según RG 4290
 */
export async function validateRG4290(userId: string): Promise<RG4290Validation> {
  const supabase = await createClient()

  // Obtener datos del usuario
  const { data: user, error } = await supabase
    .from('users')
    .select('cuit')
    .eq('id', userId)
    .single()

  if (error || !user) {
    return {
      cuit_valido: false,
      errores: ['Usuario no encontrado'],
    }
  }

  const cuit = user.cuit
  const errores: string[] = []

  // Validar formato de CUIT (XX-XXXXXXXX-X)
  if (!cuit) {
    errores.push('CUIT no proporcionado')
    return {
      cuit_valido: false,
      errores,
    }
  }

  // Validar formato básico
  const cuitRegex = /^\d{2}-\d{8}-\d{1}$/
  if (!cuitRegex.test(cuit)) {
    errores.push('Formato de CUIT inválido (debe ser XX-XXXXXXXX-X)')
  }

  // Validar dígito verificador
  const cuitSinGuiones = cuit.replace(/-/g, '')
  const digitoVerificador = parseInt(cuitSinGuiones.slice(-1))
  const cuitSinDigito = cuitSinGuiones.slice(0, -1)

  const multiplicadores = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]
  let suma = 0

  for (let i = 0; i < cuitSinDigito.length; i++) {
    suma += parseInt(cuitSinDigito[i]) * multiplicadores[i]
  }

  const resto = suma % 11
  const digitoCalculado = resto < 2 ? resto : 11 - resto

  if (digitoCalculado !== digitoVerificador) {
    errores.push('Dígito verificador de CUIT inválido')
  }

  // TODO: Integración con Web Service AFIP para validar condición IVA real
  // Por ahora, retornamos validación básica

  return {
    cuit_valido: errores.length === 0,
    condicion_iva: 'Responsable Inscripto', // Placeholder
    actividad_principal: 'Servicios', // Placeholder
    errores,
  }
}














