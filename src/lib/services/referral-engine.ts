/**
 * Referral Engine - Modelo Hook
 * Sugiere compartir código de invitación cuando el usuario gana badges
 */

import { createClient } from '@/lib/supabase/server'

export interface ReferralSuggestion {
  shouldSuggest: boolean
  reason: string
  badgeCount?: number
  referralCode?: string
  benefit?: string
}

/**
 * Verificar si se debe sugerir compartir código de invitación
 * Regla: 3 badges "Cerebro de Hierro" = sugerir compartir código
 */
export async function shouldSuggestReferral(userId: string): Promise<ReferralSuggestion> {
  const supabase = await createClient()

  // Contar badges compartibles (Cerebro de Hierro o Maestro Fiscal)
  const { data: badges, error } = await supabase
    .from('referral_badges')
    .select('codigo_referido, tipo_badge')
    .eq('user_id', userId)
    .in('tipo_badge', ['cerebro_hierro', 'maestro_fiscal'])

  if (error) {
    console.error('Error obteniendo badges:', error)
    return {
      shouldSuggest: false,
      reason: 'Error obteniendo badges',
    }
  }

  const badgesCompartibles = badges?.filter(
    (b) => b.tipo_badge === 'cerebro_hierro' || b.tipo_badge === 'maestro_fiscal'
  ) || []
  const badgeCount = badgesCompartibles.length

  // Si tiene badge "Maestro Fiscal", sugerir referral inmediatamente
  const tieneMaestroFiscal = badgesCompartibles.some((b) => b.tipo_badge === 'maestro_fiscal')
  
  // Si tiene 3 o más badges compartibles, sugerir referral
  if (tieneMaestroFiscal || badgeCount >= 3) {
    // Priorizar badge "Maestro Fiscal" si existe
    const badgeMaestroFiscal = badgesCompartibles.find((b) => b.tipo_badge === 'maestro_fiscal')
    const referralCode = badgeMaestroFiscal?.codigo_referido || badgesCompartibles[0]?.codigo_referido || null

    return {
      shouldSuggest: true,
      reason: tieneMaestroFiscal
        ? 'Has obtenido el badge "Maestro Fiscal"'
        : 'Has ganado 3 o más badges compartibles',
      badgeCount,
      referralCode: referralCode || undefined,
      benefit: tieneMaestroFiscal
        ? 'Compartí tu logro de cumplimiento fiscal perfecto'
        : 'Ganá 1 mes de suscripción Pro por cada referido activo',
    }
  }

  return {
    shouldSuggest: false,
    reason: `Tienes ${badgeCount} badge(s) compartible(s)`,
    badgeCount,
  }
}

/**
 * Obtener código de referencia del usuario
 */
export async function obtenerCodigoReferencia(userId: string): Promise<string | null> {
  const supabase = await createClient()

  // Buscar el código más reciente
  const { data: badge } = await supabase
    .from('referral_badges')
    .select('codigo_referido')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  return badge?.codigo_referido || null
}



