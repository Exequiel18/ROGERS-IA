/**
 * Agente de Investigación Proactivo
 * Busca oportunidades, analiza leads y realiza investigaciones continuas
 * Ejecuta automáticamente sin intervención manual
 */

import { createClient } from '@/lib/supabase/server'
import { getContextEngine } from '@/lib/ai/context-engine'
import { calculateDeterministicScore } from '@/lib/services/scoring'
import { getValueAuditorAgent } from './aitp/value-auditor'
import { getProjectIntegration } from '@/lib/integrations/vercel/project-integration'
// ToolLoopAgent se importa dinámicamente cuando se necesita

export interface ResearchTask {
  id: string
  type: 'lead_analysis' | 'market_research' | 'opportunity_discovery' | 'audit_qualification'
  priority: 'high' | 'medium' | 'low'
  targetId?: string // userId, clientId, etc.
  metadata?: Record<string, unknown>
}

export interface ResearchResult {
  taskId: string
  type: ResearchTask['type']
  findings: string[]
  opportunities: Array<{
    id: string
    description: string
    score: number
    action: string
  }>
  recommendations: string[]
  executedAt: Date
}

/**
 * Agente de Investigación Proactivo
 * Opera de forma continua buscando oportunidades
 */
export class ResearchAgent {
  private contextEngine = getContextEngine()
  private valueAuditor = getValueAuditorAgent()
  private projectIntegration = getProjectIntegration()

  /**
   * Ejecuta investigación de leads sin calificar
   * Busca oportunidades de alto valor
   */
  async researchUnqualifiedLeads(): Promise<ResearchResult> {
    const supabase = await createClient()
    const taskId = `research-leads-${Date.now()}`

    // 1. Buscar leads sin calificar o con score bajo
    const { data: unqualifiedLeads } = await supabase
      .from('clients')
      .select('id, nombre, email, telefono, score_calificacion, created_at')
      .or('score_calificacion.is.null,score_calificacion.lt.50')
      .order('created_at', { ascending: false })
      .limit(10)

    const findings: string[] = []
    const opportunities: ResearchResult['opportunities'] = []

    if (unqualifiedLeads && unqualifiedLeads.length > 0) {
      findings.push(`Encontrados ${unqualifiedLeads.length} leads sin calificar o con score bajo`)

      // 2. Analizar cada lead
      for (const lead of unqualifiedLeads) {
        try {
          // Obtener historial de conversación
          const { data: conversations } = await supabase
            .from('agent_logs')
            .select('mensaje_usuario, respuesta_agente, created_at')
            .eq('client_id', lead.id)
            .order('created_at', { ascending: false })
            .limit(10)

          if (conversations && conversations.length > 0) {
            // Calcular score determinista
            const conversationHistory = conversations.map((c) => ({
              role: 'user' as const,
              content: c.mensaje_usuario || '',
            }))

            const score = await calculateDeterministicScore(lead.id)

            // Si el score es alto, es una oportunidad
            if (score >= 70) {
              opportunities.push({
                id: lead.id,
                description: `Lead ${lead.nombre || lead.email} tiene score ${score} (no calificado previamente)`,
                score,
                action: 'qualify_and_contact',
              })
            }
          }
        } catch (error: any) {
          findings.push(`Error analizando lead ${lead.id}: ${error.message}`)
        }
      }
    } else {
      findings.push('No se encontraron leads sin calificar')
    }

    return {
      taskId,
      type: 'lead_analysis',
      findings,
      opportunities,
      recommendations: opportunities.length > 0
        ? [
            `Priorizar contacto con ${opportunities.length} leads de alto valor`,
            'Ejecutar calificación completa con ToolLoopAgent',
            'Generar links de pago para leads con score > 70%',
          ]
        : ['Continuar monitoreo de nuevos leads'],
      executedAt: new Date(),
    }
  }

  /**
   * Investiga oportunidades de mercado
   * Analiza conversaciones para detectar patrones
   */
  async researchMarketOpportunities(): Promise<ResearchResult> {
    const supabase = await createClient()
    const taskId = `research-market-${Date.now()}`

    // 1. Analizar conversaciones recientes para detectar dolores comunes
    const { data: recentConversations } = await supabase
      .from('agent_logs')
      .select('mensaje_usuario, intencion_detectada, created_at')
      .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: false })
      .limit(50)

    const findings: string[] = []
    const opportunities: ResearchResult['opportunities'] = []

    if (recentConversations && recentConversations.length > 0) {
      // Analizar intenciones detectadas
      const intentions = recentConversations
        .map((c) => c.intencion_detectada)
        .filter((i): i is string => i !== null && i !== undefined)

      const intentionCounts = intentions.reduce((acc, intent) => {
        acc[intent] = (acc[intent] || 0) + 1
        return acc
      }, {} as Record<string, number>)

      findings.push(`Analizadas ${recentConversations.length} conversaciones de los últimos 7 días`)
      findings.push(`Intenciones detectadas: ${Object.keys(intentionCounts).length} tipos diferentes`)

      // Identificar oportunidades basadas en intenciones frecuentes
      for (const [intent, count] of Object.entries(intentionCounts)) {
        if (count >= 3) {
          // Si aparece 3+ veces, es una oportunidad
          opportunities.push({
            id: `intent-${intent}`,
            description: `Intención "${intent}" aparece ${count} veces (oportunidad de mercado)`,
            score: Math.min(100, count * 10),
            action: 'create_content_or_offer',
          })
        }
      }
    }

    return {
      taskId,
      type: 'market_research',
      findings,
      opportunities,
      recommendations: opportunities.length > 0
        ? [
            `Crear contenido o oferta para ${opportunities.length} oportunidades detectadas`,
            'Generar guiones de marketing para intenciones frecuentes',
            'Priorizar desarrollo de features que resuelvan dolores comunes',
          ]
        : ['Continuar monitoreo de conversaciones'],
      executedAt: new Date(),
    }
  }

  /**
   * Descubre oportunidades de auditoría
   * Busca clientes que podrían beneficiarse de AI Audit
   */
  async discoverAuditOpportunities(): Promise<ResearchResult> {
    const supabase = await createClient()
    const taskId = `research-audit-${Date.now()}`

    // 1. Buscar usuarios activos sin AI Audit realizado
    const { data: activeUsers } = await supabase
      .from('users')
      .select('id, email, created_at')
      .not('cuit', 'is', null)
      .limit(20)

    const findings: string[] = []
    const opportunities: ResearchResult['opportunities'] = []

    if (activeUsers) {
      for (const user of activeUsers) {
        // Verificar si ya tiene AI Audit
        const { data: existingAudit } = await supabase
          .from('agent_logs')
          .select('id')
          .eq('user_id', user.id)
          .eq('tipo_evento', 'ai_audit_completed')
          .limit(1)
          .single()

        if (!existingAudit) {
          // Verificar si tiene conversaciones (indicador de actividad)
          const { data: conversations } = await supabase
            .from('agent_logs')
            .select('id')
            .eq('user_id', user.id)
            .eq('tipo_evento', 'mensaje')
            .limit(1)
            .single()

          if (conversations) {
            opportunities.push({
              id: user.id,
              description: `Usuario ${user.email} tiene actividad pero no AI Audit`,
              score: 75,
              action: 'suggest_ai_audit',
            })
          }
        }
      }
    }

    findings.push(`Encontrados ${opportunities.length} usuarios candidatos para AI Audit`)

    return {
      taskId,
      type: 'audit_qualification',
      findings,
      opportunities,
      recommendations: opportunities.length > 0
        ? [
            `Proponer AI Audit a ${opportunities.length} usuarios activos`,
            'Generar mensajes personalizados destacando beneficios',
            'Usar Value Auditor Agent para generar propuestas',
          ]
        : ['Todos los usuarios activos ya tienen AI Audit'],
      executedAt: new Date(),
    }
  }

  /**
   * Ejecuta todas las investigaciones proactivas
   */
  async executeAllResearch(): Promise<ResearchResult[]> {
    const results: ResearchResult[] = []

    // Ejecutar en paralelo todas las investigaciones
    const [leadsResult, marketResult, auditResult] = await Promise.all([
      this.researchUnqualifiedLeads(),
      this.researchMarketOpportunities(),
      this.discoverAuditOpportunities(),
    ])

    results.push(leadsResult, marketResult, auditResult)

    // Guardar resultados en base de datos
    const supabase = await createClient()
    for (const result of results) {
      await supabase.from('agent_logs').insert({
        tipo_evento: 'research_completed',
        metadata: {
          task_id: result.taskId,
          type: result.type,
          findings: result.findings,
          opportunities: result.opportunities,
          recommendations: result.recommendations,
          executed_at: result.executedAt.toISOString(),
        },
      })
    }

    // Enviar resultados a servicios externos si están disponibles
    try {
      const services = await this.projectIntegration.getAvailableServices()
      
      // Enviar a Analytics Service si existe
      const analyticsService = services.find((s) => s.name === 'Analytics Service')
      if (analyticsService) {
        await this.projectIntegration.callService(
          'Analytics Service',
          '/api/analytics',
          {
            method: 'POST',
            body: {
              event: 'research_completed',
              data: {
                totalTasks: results.length,
                totalOpportunities: results.reduce((sum, r) => sum + r.opportunities.length, 0),
                timestamp: new Date().toISOString(),
              },
            },
          }
        ).catch((error) => {
          console.error('Error enviando a Analytics Service:', error)
        })
      }

      // Enviar notificaciones si hay oportunidades importantes
      const totalOpportunities = results.reduce((sum, r) => sum + r.opportunities.length, 0)
      if (totalOpportunities > 0) {
        const notificationService = services.find((s) => s.name === 'Notification Service')
        if (notificationService) {
          await this.projectIntegration.callService(
            'Notification Service',
            '/api/notifications',
            {
              method: 'POST',
              body: {
                message: `Investigación completada: ${totalOpportunities} oportunidades encontradas`,
                priority: totalOpportunities > 5 ? 'high' : 'medium',
                data: results,
              },
            }
          ).catch((error) => {
            console.error('Error enviando notificación:', error)
          })
        }
      }
    } catch (error: any) {
      // No fallar si los servicios externos no están disponibles
      console.error('Error integrando con servicios externos:', error)
    }

    return results
  }
}

/**
 * Instancia singleton del agente de investigación
 */
let researchAgentInstance: ResearchAgent | null = null

export function getResearchAgent(): ResearchAgent {
  if (!researchAgentInstance) {
    researchAgentInstance = new ResearchAgent()
  }
  return researchAgentInstance
}

