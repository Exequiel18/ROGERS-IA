/**
 * Agente "Auditor de Valor" (Pre-venta Estratégica)
 * No vende bots; vende claridad
 * Realiza AI Audit para identificar SaaS Sprawl y generar Exploration Milestones
 * Lógica Liam Ottley: El valor está en la estrategia, no en el código
 */

import { createClient } from '@/lib/supabase/server'
import { createExplorationMilestone, executeAIAudit, generateFinalRecommendation } from '@/lib/services/exploration-milestone'
import { getAITPStrategist } from '../config/aitp-strategist'
import type { AgentTask, AgentResult } from '../types'

export interface SaaSSprawlAnalysis {
  totalAnnualCost: number // USD
  toolsCount: number
  disconnectedTools: Array<{
    name: string
    monthlyCost: number
    purpose: string
    canBeReplaced: boolean
  }>
  potentialSavings: number // USD anuales
  unifiedSystemCost: number // USD anuales (ROGERS IA)
  roi: number // Porcentaje
}

export interface ValueAuditReport {
  clientId: string
  saasSprawl: SaaSSprawlAnalysis
  explorationMilestone: {
    recommended: boolean
    price: number // 800-4000 USD
    durationWeeks: number
    description: string
  }
  recommendations: Array<{
    priority: 'high' | 'medium' | 'low'
    action: string
    impact: string
    savings?: number
  }>
  financialQualification: {
    qualified: boolean
    score: number
    recommendation: string
  }
}

/**
 * Agente Auditor de Valor
 * Vende claridad, no bots
 */
export class ValueAuditorAgent {
  /**
   * Realiza AI Audit completo del cliente
   * Identifica SaaS Sprawl y genera Exploration Milestone
   */
  async performValueAudit(
    userId: string,
    clientData: {
      currentTools?: Array<{ name: string; monthlyCost: number; purpose: string }>
      annualRevenue?: number
      teamSize?: number
      painPoints?: string[]
      businessGoals?: string[]
    }
  ): Promise<ValueAuditReport> {
    const supabase = await createClient()

    // 1. Analizar SaaS Sprawl
    const saasSprawl = await this.analyzeSaaSSprawl(clientData.currentTools || [])

    // 2. Calcular ahorro potencial con ROGERS IA
    const unifiedSystemCost = this.calculateUnifiedSystemCost(clientData)
    const potentialSavings = saasSprawl.totalAnnualCost - unifiedSystemCost
    const roi = potentialSavings > 0 ? (potentialSavings / saasSprawl.totalAnnualCost) * 100 : 0

    // 3. Determinar Exploration Milestone
    const explorationMilestone = this.determineExplorationMilestone(
      clientData,
      potentialSavings
    )

    // 4. Generar recomendaciones estratégicas
    const recommendations = this.generateStrategicRecommendations(
      saasSprawl,
      potentialSavings,
      clientData
    )

    // 5. Calificar financieramente
    const financialQualification = this.qualifyFinancially(
      clientData,
      potentialSavings
    )

    // 6. Ejecutar AI Audit técnico
    const auditFindings = await executeAIAudit(
      `audit-${Date.now()}`,
      {
        processes: clientData.painPoints,
        currentTechStack: clientData.currentTools?.map((t) => t.name),
        businessGoals: clientData.businessGoals,
      }
    )

    // 7. Guardar reporte en knowledge_base para contexto futuro
    await this.saveAuditToKnowledgeBase(userId, {
      saasSprawl,
      potentialSavings,
      recommendations,
      financialQualification,
    })

    return {
      clientId: userId, // Simplificado
      saasSprawl: {
        ...saasSprawl,
        unifiedSystemCost,
        roi,
      },
      explorationMilestone,
      recommendations,
      financialQualification,
    }
  }

  /**
   * Analiza SaaS Sprawl del cliente
   */
  private async analyzeSaaSSprawl(
    currentTools: Array<{ name: string; monthlyCost: number; purpose: string }>
  ): Promise<SaaSSprawlAnalysis> {
    const totalAnnualCost = currentTools.reduce(
      (sum, tool) => sum + tool.monthlyCost * 12,
      0
    )

    // Identificar herramientas desconectadas (que no se integran)
    const disconnectedTools = currentTools.map((tool) => ({
      ...tool,
      canBeReplaced: this.canBeReplacedByROGERS(tool.purpose),
    }))

    return {
      totalAnnualCost,
      toolsCount: currentTools.length,
      disconnectedTools,
      potentialSavings: 0, // Se calcula después
      unifiedSystemCost: 0, // Se calcula después
      roi: 0, // Se calcula después
    }
  }

  /**
   * Determina si una herramienta puede ser reemplazada por ROGERS IA
   */
  private canBeReplacedByROGERS(purpose: string): boolean {
    const replaceablePurposes = [
      'whatsapp',
      'crm',
      'calendario',
      'pagos',
      'facturacion',
      'marketing',
      'automatizacion',
      'atencion_cliente',
      'seguimiento',
      'reportes',
    ]

    return replaceablePurposes.some((p) =>
      purpose.toLowerCase().includes(p)
    )
  }

  /**
   * Calcula costo del sistema unificado (ROGERS IA)
   */
  private calculateUnifiedSystemCost(clientData: {
    annualRevenue?: number
    teamSize?: number
  }): number {
    // Pricing basado en revenue o team size
    // ROGERS IA reemplaza múltiples herramientas
    if (clientData.annualRevenue && clientData.annualRevenue > 1000000) {
      return 50000 // USD anuales para empresas grandes
    } else if (clientData.annualRevenue && clientData.annualRevenue > 500000) {
      return 30000 // USD anuales para empresas medianas
    } else {
      return 15000 // USD anuales para empresas pequeñas
    }
  }

  /**
   * Determina Exploration Milestone recomendado
   */
  private determineExplorationMilestone(
    clientData: {
      annualRevenue?: number
      teamSize?: number
    },
    potentialSavings: number
  ): {
    recommended: boolean
    price: number
    durationWeeks: number
    description: string
  } {
    // Si el ahorro potencial es alto, recomendar milestone completo
    if (potentialSavings > 50000) {
      return {
        recommended: true,
        price: 4000,
        durationWeeks: 4,
        description:
          'AI Audit completo con análisis de procesos, tecnología y objetivos. Identifica ahorro potencial de $' +
          potentialSavings.toLocaleString('en-US') +
          ' USD anuales.',
      }
    } else if (potentialSavings > 20000) {
      return {
        recommended: true,
        price: 2000,
        durationWeeks: 3,
        description:
          'AI Audit estándar con análisis de procesos críticos. Identifica ahorro potencial de $' +
          potentialSavings.toLocaleString('en-US') +
          ' USD anuales.',
      }
    } else {
      return {
        recommended: true,
        price: 800,
        durationWeeks: 2,
        description:
          'AI Audit básico para evaluación inicial. Identifica oportunidades de optimización.',
      }
    }
  }

  /**
   * Genera recomendaciones estratégicas
   */
  private generateStrategicRecommendations(
    saasSprawl: SaaSSprawlAnalysis,
    potentialSavings: number,
    clientData: {
      painPoints?: string[]
      businessGoals?: string[]
    }
  ): Array<{
    priority: 'high' | 'medium' | 'low'
    action: string
    impact: string
    savings?: number
  }> {
    const recommendations: Array<{
      priority: 'high' | 'medium' | 'low'
      action: string
      impact: string
      savings?: number
    }> = []

    // Recomendación 1: Reemplazar SaaS Sprawl
    if (saasSprawl.disconnectedTools.length > 0) {
      const replaceableCount = saasSprawl.disconnectedTools.filter(
        (t) => t.canBeReplaced
      ).length

      if (replaceableCount > 0) {
        recommendations.push({
          priority: 'high',
          action: `Reemplazar ${replaceableCount} herramientas desconectadas por ROGERS IA unificado`,
          impact: `Ahorro de $${potentialSavings.toLocaleString('en-US')} USD anuales`,
          savings: potentialSavings,
        })
      }
    }

    // Recomendación 2: Exploration Milestone
    recommendations.push({
      priority: 'high',
      action: 'Completar Exploration Milestone ($800-$4000 USD)',
      impact:
        'Calificar financieramente y validar ROI antes del contrato de transformación completo',
    })

    // Recomendación 3: Basada en pain points
    if (clientData.painPoints && clientData.painPoints.length > 0) {
      recommendations.push({
        priority: 'medium',
        action: `Resolver ${clientData.painPoints.length} dolores identificados mediante automatización`,
        impact: 'Mejora de eficiencia operativa y reducción de tiempo manual',
      })
    }

    return recommendations
  }

  /**
   * Califica financieramente al cliente
   */
  private qualifyFinancially(
    clientData: {
      annualRevenue?: number
      teamSize?: number
    },
    potentialSavings: number
  ): {
    qualified: boolean
    score: number
    recommendation: string
  } {
    let score = 0

    // Factor Revenue (40%)
    if (clientData.annualRevenue) {
      if (clientData.annualRevenue > 1000000) {
        score += 40
      } else if (clientData.annualRevenue > 500000) {
        score += 30
      } else if (clientData.annualRevenue > 200000) {
        score += 20
      } else {
        score += 10
      }
    }

    // Factor Ahorro Potencial (40%)
    if (potentialSavings > 50000) {
      score += 40
    } else if (potentialSavings > 20000) {
      score += 30
    } else if (potentialSavings > 10000) {
      score += 20
    } else {
      score += 10
    }

    // Factor Team Size (20%)
    if (clientData.teamSize) {
      if (clientData.teamSize > 50) {
        score += 20
      } else if (clientData.teamSize > 20) {
        score += 15
      } else if (clientData.teamSize > 10) {
        score += 10
      } else {
        score += 5
      }
    }

    const qualified = score >= 60

    return {
      qualified,
      score,
      recommendation: qualified
        ? 'Cliente calificado. Proceder con Exploration Milestone.'
        : 'Cliente requiere evaluación adicional. Considerar Exploration Milestone básico ($800 USD).',
    }
  }

  /**
   * Guarda audit en knowledge_base para contexto futuro
   */
  private async saveAuditToKnowledgeBase(
    userId: string,
    auditData: {
      saasSprawl: SaaSSprawlAnalysis
      potentialSavings: number
      recommendations: Array<{
        priority: 'high' | 'medium' | 'low'
        action: string
        impact: string
        savings?: number
      }>
      financialQualification: {
        qualified: boolean
        score: number
        recommendation: string
      }
    }
  ): Promise<void> {
    const supabase = await createClient()

    const content = `AI Audit realizado para cliente:
- SaaS Sprawl: ${auditData.saasSprawl.toolsCount} herramientas, costo anual $${auditData.saasSprawl.totalAnnualCost.toLocaleString('en-US')} USD
- Ahorro potencial: $${auditData.potentialSavings.toLocaleString('en-US')} USD anuales
- Calificación financiera: ${auditData.financialQualification.score}/100 (${auditData.financialQualification.qualified ? 'Calificado' : 'Requiere evaluación'})
- Recomendaciones: ${auditData.recommendations.map((r) => r.action).join(', ')}`

    await supabase.from('knowledge_base').insert({
      user_id: userId,
      contenido: content,
      tipo: 'audit',
      categoria: 'estrategia',
      tags: ['ai_audit', 'saas_sprawl', 'exploration_milestone'],
      activo: true,
      metadata: {
        audit_data: auditData,
        created_at: new Date().toISOString(),
      },
    })
  }

  /**
   * Ejecuta tarea del Agente Auditor de Valor
   */
  async executeTask(task: AgentTask): Promise<AgentResult> {
    const { action, userId, clientData } = task.metadata as any

    try {
      switch (action) {
        case 'perform-value-audit':
          if (!userId || !clientData) {
            throw new Error('userId y clientData requeridos')
          }

          const auditReport = await this.performValueAudit(userId, clientData)

          return {
            taskId: task.id,
            agentRole: 'architect',
            status: 'completed',
            output: auditReport,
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
 * Instancia singleton del Agente Auditor de Valor
 */
let valueAuditorInstance: ValueAuditorAgent | null = null

export function getValueAuditorAgent(): ValueAuditorAgent {
  if (!valueAuditorInstance) {
    valueAuditorInstance = new ValueAuditorAgent()
  }
  return valueAuditorInstance
}













