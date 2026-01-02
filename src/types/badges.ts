/**
 * Tipos de Badges - Sistema de Referidos Viral
 * Sincronizado con constraint CHECK de referral_badges en Supabase
 */

export type TipoBadge =
  | 'primera_victoria'
  | 'cerebro_hierro'
  | 'referido_activo'
  | 'maestro_fiscal'

export const TIPOS_BADGE: TipoBadge[] = [
  'primera_victoria',
  'cerebro_hierro',
  'referido_activo',
  'maestro_fiscal',
]

export interface BadgeMetadata {
  score_cumplimiento?: number
  fecha_obtencion?: string
  empresa_nombre?: string
  user_email?: string
  validaciones_completas?: number
  total_validaciones?: number
  sprints_completados?: number
  monto_cobrado?: number
  tiempo_activacion?: number
  [key: string]: unknown
}

export interface Badge {
  id: string
  badge_id: string
  user_id: string
  tipo_badge: TipoBadge
  codigo_referido: string
  badge_url: string
  monto_cobrado?: number
  tiempo_activacion?: number
  metadata: BadgeMetadata
  created_at: string
  updated_at: string
}

/**
 * Verifica si un string es un tipo de badge válido
 */
export function esTipoBadgeValido(tipo: string): tipo is TipoBadge {
  return TIPOS_BADGE.includes(tipo as TipoBadge)
}

/**
 * Obtiene el nombre legible de un tipo de badge
 */
export function getBadgeNombre(tipo: TipoBadge): string {
  const nombres: Record<TipoBadge, string> = {
    primera_victoria: 'Primera Victoria',
    cerebro_hierro: 'Cerebro de Hierro',
    referido_activo: 'Referido Activo',
    maestro_fiscal: 'Maestro Fiscal',
  }
  return nombres[tipo] || 'Badge'
}

/**
 * Obtiene el emoji de un tipo de badge
 */
export function getBadgeEmoji(tipo: TipoBadge): string {
  const emojis: Record<TipoBadge, string> = {
    primera_victoria: '🎯',
    cerebro_hierro: '🧠',
    referido_activo: '🔥',
    maestro_fiscal: '📋',
  }
  return emojis[tipo] || '🏆'
}

/**
 * Badges que habilitan compartir código de referido
 */
export const BADGES_COMPARTIBLES: TipoBadge[] = [
  'maestro_fiscal',
  'cerebro_hierro',
  'primera_victoria',
]






