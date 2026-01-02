/**
 * Cargador de Knowledge Base Inicial
 * Alimenta el RAG Engine con el Deep Research Pack
 * 
 * Este es el 5% del trabajo que permite el 95% autónomo
 */

import { createClient } from '@/lib/supabase/server'
import { generateEmbedding } from '@/lib/ai/embeddings'

export interface KnowledgeItem {
  contenido: string
  tipo: 'producto' | 'servicio' | 'proceso' | 'pregunta_frecuente' | 'politica' | 'compliance'
  categoria?: string
  tags?: string[]
  metadata?: Record<string, unknown>
}

/**
 * Conocimiento base del Deep Research Pack
 * Este conocimiento permite que la IA entienda el contexto de Argentina
 */
const DEEP_RESEARCH_KNOWLEDGE: KnowledgeItem[] = [
  {
    contenido: 'ROGERS IA es un operador proactivo que genera Unidades de Valor (señas cobradas y turnos confirmados) para empresas en Argentina. No es un chatbot pasivo, es un sistema que genera dinero real.',
    tipo: 'proceso',
    categoria: 'core',
    tags: ['operador', 'unidades_de_valor', 'argentina'],
  },
  {
    contenido: 'El Scoring Determinista usa la fórmula: Dolor 35% + Pago 35% + Facilidad 25% - Riesgo 15%. Umbrales: Alto (≥70), Medio (50-69), Bajo (30-49), Descartar (<30).',
    tipo: 'proceso',
    categoria: 'scoring',
    tags: ['scoring', 'formula', 'jerarquizacion'],
  },
  {
    contenido: 'Las Unidades de Valor son: 1) Señas cobradas (dinero real en ARS), 2) Turnos confirmados (compromisos reales), 3) Leads calificados (score > 70). Todo lo demás es ruido.',
    tipo: 'proceso',
    categoria: 'valor',
    tags: ['unidades_de_valor', 'señas', 'turnos', 'leads'],
  },
  {
    contenido: 'El mayor dolor de las PYMEs argentinas es el cumplimiento fiscal (AFIP/ARCA). RG 4290 valida CUIT, RG 4291 facturación electrónica, RG 4292 domicilio fiscal, RG 4280 DFE. El sistema debe guiar paso a paso.',
    tipo: 'compliance',
    categoria: 'afip',
    tags: ['afip', 'arca', 'fiscal', 'cumplimiento'],
  },
  {
    contenido: 'Mercado Pago Checkout API genera links de pago automáticamente cuando el agente detecta intención de compra. Los pagos son en ARS, sin conversión. Webhooks actualizan estados automáticamente.',
    tipo: 'proceso',
    categoria: 'pagos',
    tags: ['mercadopago', 'pagos', 'ars', 'checkout'],
  },
  {
    contenido: 'WhatsApp Business API (Meta Tech Provider) evita bloqueos. Handoff humano se activa cuando detecta frustración o oportunidad de alto valor. El sistema pausa la IA y alerta al dueño.',
    tipo: 'proceso',
    categoria: 'comunicacion',
    tags: ['whatsapp', 'handoff', 'meta_tech_provider'],
  },
  {
    contenido: 'n8n actúa como el capataz que orquesta workflows: campañas de nurturing, validación de Kill Criteria cada 24 horas, notificaciones al dueño, integraciones entre sistemas.',
    tipo: 'proceso',
    categoria: 'orquestacion',
    tags: ['n8n', 'workflows', 'automatizacion'],
  },
  {
    contenido: 'Kill Criteria descarta leads si: sin interacción > 90 días Y score < 50, rechazo explícito, o score < 20 (fuera del mercado). Se valida automáticamente cada 24 horas.',
    tipo: 'politica',
    categoria: 'leads',
    tags: ['kill_criteria', 'descartar', 'leads_muertos'],
  },
  {
    contenido: 'TTFV (Time To First Value) debe ser < 10 minutos. Flujo: Registro (2 min) + Onboarding (3 min) + Primer Valor (5 min). El usuario debe ver dinero o leads calificados en < 10 min.',
    tipo: 'proceso',
    categoria: 'onboarding',
    tags: ['ttfv', 'onboarding', 'primer_valor'],
  },
  {
    contenido: 'El Dashboard muestra 4 Números Mágicos: 1) Conversaciones Totales, 2) Leads Calificados (score > 70), 3) Ventas/Cobros Reales (ARS), 4) Tarea Semanal Crítica. Mobile-first, visible en < 10 segundos.',
    tipo: 'proceso',
    categoria: 'dashboard',
    tags: ['dashboard', 'metricas', 'numeros_magicos'],
  },
]

/**
 * Carga el conocimiento base del Deep Research Pack
 */
export async function loadDeepResearchKnowledge(userId: string): Promise<string[]> {
  const supabase = await createClient()
  const ids: string[] = []

  for (const item of DEEP_RESEARCH_KNOWLEDGE) {
    try {
      // Generar embedding
      const embedding = await generateEmbedding(item.contenido)

      // Insertar en knowledge_base
      const { data, error } = await supabase
        .from('knowledge_base')
        .insert({
          user_id: userId,
          contenido: item.contenido,
          tipo: item.tipo,
          categoria: item.categoria,
          tags: item.tags || [],
          embedding,
          metadata: item.metadata || {},
          activo: true,
        })
        .select('id')
        .single()

      if (error) {
        console.error(`Error cargando conocimiento: ${item.contenido.substring(0, 50)}...`, error)
        continue
      }

      if (data) {
        ids.push(data.id)
      }
    } catch (error) {
      console.error('Error en loadDeepResearchKnowledge:', error)
    }
  }

  return ids
}

/**
 * Carga conocimiento específico del negocio
 */
export async function loadBusinessKnowledge(
  userId: string,
  items: KnowledgeItem[]
): Promise<string[]> {
  const supabase = await createClient()
  const ids: string[] = []

  for (const item of items) {
    try {
      const embedding = await generateEmbedding(item.contenido)

      const { data, error } = await supabase
        .from('knowledge_base')
        .insert({
          user_id: userId,
          contenido: item.contenido,
          tipo: item.tipo,
          categoria: item.categoria,
          tags: item.tags || [],
          embedding,
          metadata: item.metadata || {},
          activo: true,
        })
        .select('id')
        .single()

      if (error) {
        console.error(`Error cargando conocimiento de negocio:`, error)
        continue
      }

      if (data) {
        ids.push(data.id)
      }
    } catch (error) {
      console.error('Error en loadBusinessKnowledge:', error)
    }
  }

  return ids
}

/**
 * Inicializa la knowledge base para un usuario nuevo
 * Carga el Deep Research Pack automáticamente
 */
export async function initializeKnowledgeBase(userId: string): Promise<{
  deepResearchIds: string[]
  message: string
}> {
  const ids = await loadDeepResearchKnowledge(userId)

  return {
    deepResearchIds: ids,
    message: `Knowledge base inicializada con ${ids.length} items del Deep Research Pack`,
  }
}














