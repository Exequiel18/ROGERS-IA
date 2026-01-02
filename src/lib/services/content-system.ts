/**
 * Content System - Motor de Distribución (El Holograma)
 * Sistematiza producción de contenido usando "Authority Hack"
 * Genera tráfico orgánico masivo hacia lead magnet
 */

export interface ContentPiece {
  id: string
  type: 'youtube' | 'reels' | 'blog' | 'linkedin'
  title: string
  script: string
  keywords: string[]
  authoritySource: string
  leadMagnet: string
  status: 'draft' | 'scheduled' | 'published'
  publishDate?: Date
  metrics?: ContentMetrics
}

export interface ContentMetrics {
  views: number
  engagement: number
  leads: number
  conversions: number
}

export interface AuthoritySource {
  name: string
  category: 'tech' | 'entrepreneurship' | 'business'
  topics: string[]
  credibility: number // 0-100
}

/**
 * Genera contenido usando Authority Hack
 */
export function generateContentWithAuthorityHack(
  topic: string,
  authoritySource: AuthoritySource
): ContentPiece {
  const script = buildContentScript(topic, authoritySource)
  const keywords = extractKeywords(topic, authoritySource)

  return {
    id: `content-${Date.now()}`,
    type: 'youtube',
    title: generateTitle(topic, authoritySource),
    script,
    keywords,
    authoritySource: authoritySource.name,
    leadMagnet: 'ROGERS', // Comentá 'ROGERS' para recibir link
    status: 'draft',
  }
}

/**
 * Construye el script del contenido
 */
function buildContentScript(
  topic: string,
  authoritySource: AuthoritySource
): string {
  return `
# ${topic} - Basado en ${authoritySource.name}

## Introducción
Hoy vamos a hablar de ${topic}, un tema que ${authoritySource.name} ha destacado recientemente.

## Contenido Principal
${generateContentBody(topic, authoritySource)}

## Call to Action
Si querés implementar esto en tu negocio, comentá 'ROGERS' y te envío el link de pago para empezar.

## Lead Magnet
ROGERS IA te ayuda a automatizar tu negocio y generar Unidades de Valor desde el día 1.
  `.trim()
}

/**
 * Genera el cuerpo del contenido
 */
function generateContentBody(
  topic: string,
  authoritySource: AuthoritySource
): string {
  // Basado en el tema y la fuente de autoridad
  return `
Basado en las últimas tendencias que ${authoritySource.name} ha identificado, 
${topic} es clave para el éxito en el mercado argentino.

ROGERS IA implementa estas estrategias de forma automatizada, permitiéndote 
enfocarte en lo que realmente importa: generar Unidades de Valor.
  `.trim()
}

/**
 * Genera título optimizado
 */
function generateTitle(topic: string, authoritySource: AuthoritySource): string {
  return `${topic}: Lo que ${authoritySource.name} no te cuenta | ROGERS IA`
}

/**
 * Extrae keywords del tema y fuente
 */
function extractKeywords(
  topic: string,
  authoritySource: AuthoritySource
): string[] {
  const baseKeywords = topic.toLowerCase().split(' ')
  const authorityKeywords = [
    authoritySource.name.toLowerCase(),
    authoritySource.category,
  ]
  const rogersKeywords = ['rogers ia', 'automatización', 'argentina', 'ia']

  return [...baseKeywords, ...authorityKeywords, ...rogersKeywords]
}

/**
 * Fuentes de autoridad predefinidas
 */
export const AUTHORITY_SOURCES: AuthoritySource[] = [
  {
    name: 'Liam Ottley',
    category: 'entrepreneurship',
    topics: ['AI automation', 'SaaS scaling', 'Agentic systems'],
    credibility: 95,
  },
  {
    name: 'TechCrunch',
    category: 'tech',
    topics: ['AI trends', 'Startup news', 'Technology'],
    credibility: 90,
  },
  {
    name: 'Emprendedores Argentina',
    category: 'entrepreneurship',
    topics: ['Negocios locales', 'Mercado argentino', 'Emprendimiento'],
    credibility: 85,
  },
]

/**
 * Genera plan de contenido semanal
 */
export function generateWeeklyContentPlan(
  themes: string[]
): ContentPiece[] {
  return themes.map((theme, index) => {
    const authoritySource =
      AUTHORITY_SOURCES[index % AUTHORITY_SOURCES.length]
    return generateContentWithAuthorityHack(theme, authoritySource)
  })
}

/**
 * Procesa comentarios "ROGERS" y genera leads
 */
export function processROGERSComment(
  comment: string,
  source: 'youtube' | 'reels' | 'linkedin'
): {
  isLead: boolean
  leadData?: {
    source: string
    timestamp: Date
    contentId: string
  }
} {
  const hasROGERS = comment.toLowerCase().includes('rogers')

  if (hasROGERS) {
    return {
      isLead: true,
      leadData: {
        source,
        timestamp: new Date(),
        contentId: `content-${Date.now()}`,
      },
    }
  }

  return { isLead: false }
}














