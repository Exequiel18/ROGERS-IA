/**
 * Sistema de Referidos Viral - Modelo Hook
 * Genera Badges de Éxito cuando se logra Primera Victoria
 */

export interface BadgeExito {
  id: string
  userId: string
  nombreEmpresa: string
  fechaVictoria: Date
  montoCobrado: number
  tiempoActivacion: number // en segundos
  badgeUrl: string
  codigoReferido: string
}

export interface ReferralMetrics {
  totalReferidos: number
  referidosActivos: number
  tasaConversion: number
  costoSalida: number
  retencionDia30: number
}

/**
 * Genera Badge de Éxito cuando se logra Primera Victoria
 */
export function generarBadgeExito(
  userId: string,
  nombreEmpresa: string,
  montoCobrado: number,
  tiempoActivacion: number
): BadgeExito {
  const codigoReferido = generarCodigoReferido(userId)
  const badgeUrl = generarBadgeUrl(codigoReferido)

  return {
    id: `badge-${Date.now()}`,
    userId,
    nombreEmpresa,
    fechaVictoria: new Date(),
    montoCobrado,
    tiempoActivacion,
    badgeUrl,
    codigoReferido,
  }
}

/**
 * Genera código único de referido
 */
function generarCodigoReferido(userId: string): string {
  const timestamp = Date.now().toString(36).toUpperCase()
  const userIdShort = userId.substring(0, 8).toUpperCase()
  return `REF-${userIdShort}-${timestamp}`
}

/**
 * Genera URL del badge compartible
 */
function generarBadgeUrl(codigoReferido: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  return `${baseUrl}/badge/${codigoReferido}`
}

/**
 * Calcula métricas de referidos para aumentar costo de salida
 */
export function calcularMetricasReferidos(
  totalReferidos: number,
  referidosActivos: number,
  referidosConPago: number
): ReferralMetrics {
  const tasaConversion = referidosActivos > 0 
    ? (referidosConPago / referidosActivos) * 100 
    : 0

  // Aumenta costo de salida basado en inversión en contactos
  const costoSalida = totalReferidos * 2.5 // Factor de inversión
  
  // Retención mejorada cuando hay referidos (inversión emocional)
  const retencionBase = 5 // Retención típica día 30
  const retencionDia30 = Math.min(
    retencionBase + (totalReferidos * 0.8),
    25 // Máximo 25% (vs 5-7% típico)
  )

  return {
    totalReferidos,
    referidosActivos,
    tasaConversion,
    costoSalida,
    retencionDia30,
  }
}

/**
 * Genera mensaje de WhatsApp para compartir badge
 */
export function generarMensajeWhatsApp(badge: BadgeExito): string {
  return `🎉 ¡Primera Victoria en ${badge.tiempoActivacion}s! 🎉

${badge.nombreEmpresa} ya está cobrando con ROGERS IA

${badge.badgeUrl}

¿Querés que tu negocio también genere cobros automáticos? 
Usá mi código: ${badge.codigoReferido}`
}








