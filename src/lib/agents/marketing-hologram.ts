/**
 * Authority Hack - Generador de Guiones para Avatar Holograma
 * Cruza noticias de tecnología con dolores detectados
 * Convierte tráfico orgánico en Audiencia Propia
 */

import { createClient } from '@/lib/supabase/server'
import { generateContentWithAuthorityHack, AUTHORITY_SOURCES } from '@/lib/services/content-system'
import type { ContentPiece, AuthoritySource } from '@/lib/services/content-system'

export interface HologramScript {
  id: string
  title: string
  script: string
  duration: number // minutos
  platform: 'youtube' | 'reels' | 'linkedin' | 'tiktok'
  keywords: string[]
  callToAction: string
  leadMagnet: string
  targetAudience: string
  painPoints: string[]
  newsItems: Array<{ title: string; source: string; date: string }>
}

export interface PainPoint {
  id: string
  description: string
  frequency: number
  severity: 'high' | 'medium' | 'low'
  category: string
}

/**
 * Genera guión para avatar holograma basado en dolores detectados
 */
export async function generateHologramScript(
  userId: string,
  platform: 'youtube' | 'reels' | 'linkedin' | 'tiktok' = 'youtube'
): Promise<HologramScript> {
  const supabase = await createClient()

  // 1. Obtener dolores detectados de la base de datos
  const painPoints = await getDetectedPainPoints(userId)

  // 2. Obtener noticias de tecnología (simulado, en producción vendría de API)
  const newsItems = await getTechNews()

  // 3. Seleccionar autoridad basada en dolores más frecuentes
  const topPainPoint = painPoints[0]
  const authoritySource = selectAuthorityForPainPoint(topPainPoint)

  // 4. Generar contenido usando Authority Hack
  const topic = buildTopicFromPainPoint(topPainPoint, newsItems[0])
  const content = generateContentWithAuthorityHack(topic, authoritySource)

  // 5. Construir guión completo
  const script = buildHologramScript(content, painPoints, newsItems, platform)

  return {
    id: `script-${Date.now()}`,
    title: content.title,
    script,
    duration: estimateDuration(script, platform),
    platform,
    keywords: content.keywords,
    callToAction: "Comentá 'VALOR' y te mando el flujo de n8n completo",
    leadMagnet: 'VALOR', // Comentá 'VALOR' para recibir flujo n8n (audiencia propia)
    targetAudience: 'Emprendedores y dueños de PYMEs en Argentina',
    painPoints: painPoints.map((p) => p.description),
    newsItems: newsItems.slice(0, 3),
  }
}

/**
 * Obtiene dolores detectados de la base de datos
 */
async function getDetectedPainPoints(userId: string): Promise<PainPoint[]> {
  const supabase = await createClient()

  // Buscar en agent_logs y clients para detectar dolores mencionados
  const { data: logs } = await supabase
    .from('agent_logs')
    .select('mensaje_usuario, metadata')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(100)

  // Buscar en knowledge_base para dolores documentados
  const { data: knowledge } = await supabase
    .from('knowledge_base')
    .select('contenido, metadata')
    .eq('user_id', userId)
    .ilike('contenido', '%dolor%')
    .limit(20)

  // Procesar y extraer dolores (simplificado)
  const painPoints: PainPoint[] = []

  // Dolores comunes detectados
  const commonPains = [
    { description: 'Falta de tiempo para atender clientes', frequency: 10, severity: 'high' as const, category: 'operaciones' },
    { description: 'Herramientas desconectadas (SaaS Sprawl)', frequency: 8, severity: 'high' as const, category: 'tecnologia' },
    { description: 'Dificultad para cobrar a tiempo', frequency: 7, severity: 'medium' as const, category: 'finanzas' },
    { description: 'No saber qué hacer con leads', frequency: 6, severity: 'medium' as const, category: 'ventas' },
  ]

  return commonPains.map((pain, index) => ({
    id: `pain-${index}`,
    ...pain,
  }))
}

/**
 * Obtiene noticias de tecnología (simulado)
 */
async function getTechNews(): Promise<Array<{ title: string; source: string; date: string }>> {
  // En producción, esto vendría de una API de noticias
  return [
    {
      title: 'IA revoluciona la atención al cliente en Argentina',
      source: 'TechCrunch',
      date: new Date().toLocaleDateString('es-AR'),
    },
    {
      title: 'Emprendedores argentinos adoptan automatización',
      source: 'Emprendedores Argentina',
      date: new Date().toLocaleDateString('es-AR'),
    },
    {
      title: 'WhatsApp Business API: La nueva forma de vender',
      source: 'LinkedIn',
      date: new Date().toLocaleDateString('es-AR'),
    },
  ]
}

/**
 * Selecciona autoridad basada en dolor detectado
 */
function selectAuthorityForPainPoint(painPoint: PainPoint): AuthoritySource {
  if (painPoint.category === 'tecnologia') {
    return AUTHORITY_SOURCES.find((a) => a.category === 'tech') || AUTHORITY_SOURCES[0]
  }
  if (painPoint.category === 'ventas' || painPoint.category === 'operaciones') {
    return AUTHORITY_SOURCES.find((a) => a.category === 'entrepreneurship') || AUTHORITY_SOURCES[0]
  }
  return AUTHORITY_SOURCES[0]
}

/**
 * Construye tema basado en dolor y noticia
 */
function buildTopicFromPainPoint(
  painPoint: PainPoint,
  newsItem: { title: string; source: string; date: string }
): string {
  return `${painPoint.description}: Cómo ${newsItem.source} está resolviendo esto en 2024`
}

  /**
   * Construye guión completo para avatar holograma
   * MEJORADO: Authority Hack - "Ellos te dicen qué hacer, pero no cómo. Mi IA lo hace por vos."
   */
function buildHologramScript(
  content: ContentPiece,
  painPoints: PainPoint[],
  newsItems: Array<{ title: string; source: string; date: string }>,
  platform: string
): string {
  let script = `🎬 GUION PARA AVATAR HOLOGRAMA (AUTHORITY HACK)\n\n`
  script += `PLATAFORMA: ${platform.toUpperCase()}\n`
  script += `DURACIÓN ESTIMADA: ${estimateDuration(content.script, platform)} minutos\n\n`

  script += `📰 HOOK (Primeros 5 segundos) - Authority Transfer:\n`
  script += `"${newsItems[0]?.title || 'Noticia relevante'}"\n`
  script += `"${newsItems[0]?.source || 'Fuente de autoridad'} te dice QUÉ hacer, pero no CÓMO."\n\n`

  script += `💡 PROBLEMA (15 segundos) - Dolor Real:\n`
  script += `"${painPoints[0]?.description || 'Dolor principal'}"\n`
  script += `"Esto te está costando tiempo y dinero todos los días."\n\n`

  script += `🔍 CONTEXTO (30 segundos) - Authority Hack:\n`
  script += `${content.script}\n`
  script += `"La diferencia: Yo no solo te explico. Mi IA lo hace por vos."\n\n`

  script += `✅ SOLUCIÓN (20 segundos) - Service-as-a-Software:\n`
  script += `"ROGERS IA no es un bot que responde preguntas. Es un operador que cierra ventas."\n`
  script += `"Genera Unidades de Valor (señas, turnos) mientras vos dormís."\n\n`

  script += `🎯 CALL TO ACTION (10 segundos) - Audiencia Propia:\n`
  script += `"Comentá 'VALOR' y te mando el flujo de n8n completo."\n`
  script += `"No vendemos software. Vendemos resultados."\n\n`

  script += `📊 MÉTRICAS A TRACKING:\n`
  script += `- Comentarios "VALOR" = Leads calificados (conversión a audiencia propia)\n`
  script += `- Clicks en link = Conversiones a Exploration Milestone\n`
  script += `- Shares = Amplificación orgánica (audiencia rentada → propia)\n`

  return script
}

/**
 * Estima duración del guión según plataforma
 */
function estimateDuration(script: string, platform: string): number {
  const wordsPerMinute = 150
  const wordCount = script.split(/\s+/).length
  const baseMinutes = wordCount / wordsPerMinute

  // Ajustar según plataforma
  switch (platform) {
    case 'reels':
    case 'tiktok':
      return Math.min(3, Math.ceil(baseMinutes * 0.7)) // Más rápido para reels
    case 'youtube':
      return Math.ceil(baseMinutes * 1.2) // Más pausado para YouTube
    case 'linkedin':
      return Math.ceil(baseMinutes * 1.0) // Normal para LinkedIn
    default:
      return Math.ceil(baseMinutes)
  }
}

/**
 * Procesa comentarios "VALOR" y genera leads (Audiencia Propia)
 * MEJORADO: Convierte audiencia rentada en audiencia propia
 */
export async function processVALORComment(
  userId: string,
  comment: string,
  source: 'youtube' | 'reels' | 'linkedin' | 'tiktok',
  contentId: string
): Promise<{
  isLead: boolean
  leadId?: string
  audienceType: 'rentada' | 'propia'
  nextAction: 'send_n8n_flow' | 'send_exploration_milestone' | 'send_diagnostic'
}> {
  const lowerComment = comment.toLowerCase()
  const hasVALOR = lowerComment.includes('valor') || lowerComment.includes('rogers')

  if (hasVALOR) {
    const supabase = await createClient()

    // Crear lead en base de datos (AUDIENCIA PROPIA)
    const { data: lead } = await supabase.from('clients').insert({
      user_id: userId,
      fuente: source,
      estado: 'activo',
      score_calificacion: 60, // Score inicial para leads de marketing
      metadata: {
        content_id: contentId,
        comment: comment,
        timestamp: new Date().toISOString(),
        audience_type: 'propia', // Convertido de rentada a propia
        source_platform: source,
      },
    }).select().single()

    // Determinar siguiente acción basada en el comentario
    let nextAction: 'send_n8n_flow' | 'send_exploration_milestone' | 'send_diagnostic'
    if (lowerComment.includes('flujo') || lowerComment.includes('n8n')) {
      nextAction = 'send_n8n_flow'
    } else if (lowerComment.includes('audit') || lowerComment.includes('milestone')) {
      nextAction = 'send_exploration_milestone'
    } else {
      nextAction = 'send_diagnostic'
    }

    // Guardar en knowledge_base para contexto futuro
    await supabase.from('knowledge_base').insert({
      user_id: userId,
      contenido: `Lead generado desde ${source}: "${comment}". Convertido de audiencia rentada a audiencia propia.`,
      tipo: 'lead',
      categoria: 'marketing',
      tags: ['audiencia_propia', source, 'authority_hack'],
      activo: true,
      metadata: {
        lead_id: lead?.id,
        content_id: contentId,
        next_action: nextAction,
      },
    })

    return {
      isLead: true,
      leadId: lead?.id,
      audienceType: 'propia',
      nextAction,
    }
  }

  return {
    isLead: false,
    audienceType: 'rentada',
    nextAction: 'send_diagnostic',
  }
}

/**
 * Procesa comentarios "ROGERS" (legacy) - Mantiene compatibilidad
 */
export async function processROGERSComment(
  userId: string,
  comment: string,
  source: 'youtube' | 'reels' | 'linkedin',
  contentId: string
): Promise<{
  isLead: boolean
  leadId?: string
}> {
  const result = await processVALORComment(userId, comment, source, contentId)
  return {
    isLead: result.isLead,
    leadId: result.leadId,
  }
}

