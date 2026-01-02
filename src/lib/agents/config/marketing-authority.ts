/**
 * Agente de Marketing (Authority Hack)
 * Genera guiones para avatar holograma
 * Convierte tráfico orgánico en Audiencia Propia
 */

import { createClient } from '@/lib/supabase/server'
import type { AgentTask, AgentResult } from '../types'

export interface MarketingAuthorityConfig {
  focusMarket: 'argentina' | 'latam' | 'global'
  contentTypes: string[]
}

const DEFAULT_CONFIG: Required<MarketingAuthorityConfig> = {
  focusMarket: 'argentina',
  contentTypes: ['noticias_tecnologia', 'emprendedores', 'casos_exito'],
}

/**
 * Agente de Marketing - Authority Hack
 */
export class MarketingAuthorityAgent {
  private config: Required<MarketingAuthorityConfig>

  constructor(config: MarketingAuthorityConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
  }

  /**
   * Genera guión para avatar holograma
   */
  async generateHologramScript(topic: string, context?: {
    newsItems?: Array<{ title: string; source: string; date: string }>
    entrepreneurs?: Array<{ name: string; company: string; achievement: string }>
  }): Promise<{
    scriptId: string
    script: string
    duration: number // minutos estimados
    callToAction: string
    targetAudience: string
  }> {
    // Construir guión basado en contexto
    let script = `🎬 GUION PARA AVATAR HOLOGRAMA\n\n`
    script += `Tema: ${topic}\n\n`

    // Agregar noticias de tecnología si están disponibles
    if (context?.newsItems && context.newsItems.length > 0) {
      script += `📰 CONTEXTO DE NOTICIAS:\n`
      context.newsItems.forEach((news, index) => {
        script += `${index + 1}. ${news.title} (${news.source}, ${news.date})\n`
      })
      script += `\n`
    }

    // Agregar casos de emprendedores si están disponibles
    if (context?.entrepreneurs && context.entrepreneurs.length > 0) {
      script += `🚀 CASOS DE ÉXITO:\n`
      context.entrepreneurs.forEach((entrepreneur, index) => {
        script += `${index + 1}. ${entrepreneur.name} (${entrepreneur.company}): ${entrepreneur.achievement}\n`
      })
      script += `\n`
    }

    // Agregar mensaje principal
    script += `💬 MENSAJE PRINCIPAL:\n`
    script += `"En Argentina, la transformación digital ya no es opcional. ` +
      `ROGERS IA está ayudando a empresas como la tuya a eliminar el SaaS Sprawl ` +
      `y generar Unidades de Valor reales. No más herramientas desconectadas. ` +
      `Un operador proactivo que trabaja 24/7 para tu negocio."\n\n`

    // Call to action
    const callToAction = `¿Querés ver cómo ROGERS IA puede transformar tu negocio? ` +
      `Agendá una llamada gratuita o probá el sistema ahora mismo.`

    script += `🎯 CALL TO ACTION:\n${callToAction}\n`

    const scriptId = `script-${Date.now()}`

    return {
      scriptId,
      script,
      duration: 3, // minutos estimados
      callToAction,
      targetAudience: 'Emprendedores y dueños de PYMEs en Argentina',
    }
  }

  /**
   * Identifica oportunidades de conversión
   */
  async identifyConversionOpportunities(userId: string): Promise<{
    opportunities: Array<{
      type: 'email_capture' | 'whatsapp_list' | 'lead_magnet'
      description: string
      priority: 'high' | 'medium' | 'low'
    }>
  }> {
    const supabase = await createClient()

    // Analizar conversaciones y leads
    const { data: conversations } = await supabase
      .from('conversaciones')
      .select('*')
      .eq('user_id', userId)
      .eq('estado', 'activa')
      .order('created_at', { ascending: false })
      .limit(50)

    const opportunities = []

    // Oportunidad: Email capture si hay muchas conversaciones activas
    if (conversations && conversations.length > 20) {
      opportunities.push({
        type: 'email_capture' as const,
        description: `${conversations.length} conversaciones activas. Oportunidad de capturar emails para nurturing.`,
        priority: 'high' as const,
      })
    }

    // Oportunidad: WhatsApp list si hay leads calificados
    const { data: leads } = await supabase
      .from('clients')
      .select('*')
      .eq('user_id', userId)
      .gte('score_calificacion', 70)
      .limit(10)

    if (leads && leads.length > 5) {
      opportunities.push({
        type: 'whatsapp_list' as const,
        description: `${leads.length} leads calificados. Crear lista de WhatsApp para campañas.`,
        priority: 'high' as const,
      })
    }

    // Oportunidad: Lead magnet si hay tráfico orgánico
    opportunities.push({
      type: 'lead_magnet' as const,
      description: 'Crear lead magnet (guía gratuita) para capturar audiencia orgánica.',
      priority: 'medium' as const,
    })

    return { opportunities }
  }

  /**
   * Construye Audiencia Propia (listas email/WhatsApp)
   */
  async buildOwnAudience(userId: string): Promise<{
    emailList: {
      total: number
      newThisMonth: number
    }
    whatsappList: {
      total: number
      newThisMonth: number
    }
  }> {
    const supabase = await createClient()

    // Obtener clientes con email
    const { data: clientsWithEmail } = await supabase
      .from('clients')
      .select('email, created_at')
      .eq('user_id', userId)
      .not('email', 'is', null)

    // Obtener clientes con WhatsApp
    const { data: clientsWithWhatsApp } = await supabase
      .from('clients')
      .select('whatsapp, created_at')
      .eq('user_id', userId)
      .not('whatsapp', 'is', null)

    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const emailList = {
      total: clientsWithEmail?.length || 0,
      newThisMonth:
        clientsWithEmail?.filter((c) => new Date(c.created_at) >= startOfMonth).length || 0,
    }

    const whatsappList = {
      total: clientsWithWhatsApp?.length || 0,
      newThisMonth:
        clientsWithWhatsApp?.filter((c) => new Date(c.created_at) >= startOfMonth).length || 0,
    }

    return {
      emailList,
      whatsappList,
    }
  }

  /**
   * Ejecuta tarea del Agente de Marketing
   */
  async executeTask(task: AgentTask): Promise<AgentResult> {
    const { action, topic, context, userId } = task.metadata as any

    try {
      switch (action) {
        case 'generate-hologram-script':
          if (!topic) {
            throw new Error('topic requerido')
          }

          const script = await this.generateHologramScript(topic, context)

          return {
            taskId: task.id,
            agentRole: 'marketing',
            status: 'completed',
            output: script,
            bmadCompliant: true,
          }

        case 'identify-conversion-opportunities':
          if (!userId) {
            throw new Error('userId requerido')
          }

          const opportunities = await this.identifyConversionOpportunities(userId)

          return {
            taskId: task.id,
            agentRole: 'marketing',
            status: 'completed',
            output: opportunities,
            bmadCompliant: true,
          }

        case 'build-own-audience':
          if (!userId) {
            throw new Error('userId requerido')
          }

          const audience = await this.buildOwnAudience(userId)

          return {
            taskId: task.id,
            agentRole: 'marketing',
            status: 'completed',
            output: audience,
            bmadCompliant: true,
          }

        default:
          throw new Error(`Acción no reconocida: ${action}`)
      }
    } catch (error: any) {
      return {
        taskId: task.id,
        agentRole: 'marketing',
        status: 'error',
        error: error.message,
        bmadCompliant: false,
      }
    }
  }
}

/**
 * Instancia singleton del Agente de Marketing
 */
let marketingAuthorityInstance: MarketingAuthorityAgent | null = null

export function getMarketingAuthorityAgent(
  config?: MarketingAuthorityConfig
): MarketingAuthorityAgent {
  if (!marketingAuthorityInstance) {
    marketingAuthorityInstance = new MarketingAuthorityAgent(config)
  }
  return marketingAuthorityInstance
}













