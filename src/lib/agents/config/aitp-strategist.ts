/**
 * Agente Estratega (The AITP)
 * Realiza AI Audit y identifica Exploration Milestones
 * Lógica Liam Ottley: 95% ejecución IA, 5% dirección estratégica
 */

import { createExplorationMilestone, executeAIAudit, generateFinalRecommendation } from '@/lib/services/exploration-milestone'
import { createClient } from '@/lib/supabase/server'
import type { AgentTask, AgentResult } from '../types'

export interface AITPStrategistConfig {
  minAuditPrice: number // Default: 800 USD
  maxAuditPrice: number // Default: 4000 USD
  auditDurationWeeks: number // Default: 2-4 semanas
}

const DEFAULT_CONFIG: Required<AITPStrategistConfig> = {
  minAuditPrice: 800,
  maxAuditPrice: 4000,
  auditDurationWeeks: 3,
}

/**
 * Agente Estratega - Ejecuta AI Audit y Exploration Milestones
 */
export class AITPStrategist {
  private config: Required<AITPStrategistConfig>

  constructor(config: AITPStrategistConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
  }

  /**
   * Ejecuta AI Audit para un cliente
   */
  async executeAIAuditForClient(
    clientId: string,
    clientData: {
      processes?: string[]
      currentTechStack?: string[]
      businessGoals?: string[]
      budget?: number
      businessSize?: 'small' | 'medium' | 'large'
      urgency?: 'high' | 'medium' | 'low'
    }
  ): Promise<{
    milestone: ReturnType<typeof createExplorationMilestone>
    findings: Awaited<ReturnType<typeof executeAIAudit>>
    recommendation: 'proceed' | 'reject' | 'modify'
  }> {
    // 1. Crear Exploration Milestone
    const milestone = createExplorationMilestone({
      clientId,
      budget: clientData.budget,
      businessSize: clientData.businessSize,
      urgency: clientData.urgency,
    })

    // 2. Ejecutar AI Audit
    const findings = await executeAIAudit(milestone.id, {
      processes: clientData.processes,
      currentTechStack: clientData.currentTechStack,
      businessGoals: clientData.businessGoals,
    })

    // 3. Actualizar milestone con findings
    milestone.findings = findings

    // 4. Generar recomendación final
    const recommendation = generateFinalRecommendation(milestone)

    // 5. Registrar en base de datos
    const supabase = await createClient()
    await supabase.from('agent_logs').insert({
      user_id: milestone.clientId, // TODO: Obtener userId real
      client_id: clientId,
      tipo_evento: 'compliance_check',
      metadata: {
        milestone_id: milestone.id,
        audit_price: milestone.price,
        recommendation,
        findings_count: findings.length,
        financial_qualified: milestone.financialQualification.qualified,
      },
    })

    return {
      milestone,
      findings,
      recommendation,
    }
  }

  /**
   * Identifica Exploration Milestones para un cliente
   */
  async identifyExplorationMilestones(clientId: string): Promise<{
    milestones: Array<{
      id: string
      price: number
      durationWeeks: number
      description: string
    }>
  }> {
    const supabase = await createClient()

    // Obtener datos del cliente
    const { data: client } = await supabase
      .from('clients')
      .select('*')
      .eq('id', clientId)
      .single()

    if (!client) {
      throw new Error('Cliente no encontrado')
    }

    // Determinar milestones basados en tamaño del negocio
    const milestones = []

    if (client.score_calificacion >= 70) {
      // Cliente calificado - Milestone completo
      milestones.push({
        id: `milestone-full-${Date.now()}`,
        price: this.config.maxAuditPrice,
        durationWeeks: 4,
        description: 'AI Audit completo con análisis de procesos, tecnología y objetivos',
      })
    } else if (client.score_calificacion >= 50) {
      // Cliente medio - Milestone estándar
      milestones.push({
        id: `milestone-standard-${Date.now()}`,
        price: this.config.maxAuditPrice / 2,
        durationWeeks: 3,
        description: 'AI Audit estándar con análisis de procesos críticos',
      })
    } else {
      // Cliente bajo - Milestone básico
      milestones.push({
        id: `milestone-basic-${Date.now()}`,
        price: this.config.minAuditPrice,
        durationWeeks: 2,
        description: 'AI Audit básico para evaluación inicial',
      })
    }

    return { milestones }
  }

  /**
   * Ejecuta tarea del Agente Estratega
   */
  async executeTask(task: AgentTask): Promise<AgentResult> {
    const { action, clientId, clientData } = task.metadata as any

    try {
      switch (action) {
        case 'execute-ai-audit':
          if (!clientId || !clientData) {
            throw new Error('clientId y clientData requeridos')
          }

          const auditResult = await this.executeAIAuditForClient(clientId, clientData)

          return {
            taskId: task.id,
            agentRole: 'architect',
            status: 'completed',
            output: {
              milestone: auditResult.milestone,
              findings: auditResult.findings,
              recommendation: auditResult.recommendation,
            },
            bmadCompliant: true,
          }

        case 'identify-milestones':
          if (!clientId) {
            throw new Error('clientId requerido')
          }

          const milestones = await this.identifyExplorationMilestones(clientId)

          return {
            taskId: task.id,
            agentRole: 'architect',
            status: 'completed',
            output: milestones,
            bmadCompliant: true,
          }

        default:
          throw new Error(`Acción no reconocida: ${action}`)
      }
    } catch (error: any) {
      return {
        taskId: task.id,
        agentRole: 'architect',
        status: 'error',
        error: error.message,
        bmadCompliant: false,
      }
    }
  }
}

/**
 * Instancia singleton del Agente Estratega
 */
let aitpStrategistInstance: AITPStrategist | null = null

export function getAITPStrategist(config?: AITPStrategistConfig): AITPStrategist {
  if (!aitpStrategistInstance) {
    aitpStrategistInstance = new AITPStrategist(config)
  }
  return aitpStrategistInstance
}













