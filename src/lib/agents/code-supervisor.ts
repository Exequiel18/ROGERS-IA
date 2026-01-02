/**
 * Supervisor de Código - MAS (Multi-Agent System)
 * Coordina agentes especializados para validar código en tiempo real
 * Integrado con n8n para orquestación y Supabase para RAG
 */

import { getN8NOrchestrator } from '@/lib/integrations/n8n/orchestrator'
import { getSupabaseClient } from '@/lib/supabase/script-client'
import type { CodeSupervisionRequest, CodeSupervisionResponse } from '@/app/api/cursor/supervise/route'
import { ArchitectureSupervisor } from './supervisors/architecture-supervisor'
import { FiscalSupervisor } from './supervisors/fiscal-supervisor'
import { UXSupervisor } from './supervisors/ux-supervisor'
import { getAgentBridge } from '@/lib/antigravity/agent-bridge'

export interface SupervisorStatus {
  active: boolean
  agents: {
    architecture: boolean
    fiscal: boolean
    ux: boolean
  }
  lastValidation?: string
  totalValidations: number
}

/**
 * Supervisor principal que coordina agentes especializados
 */
export class CodeSupervisor {
  private architectureSupervisor: ArchitectureSupervisor
  private fiscalSupervisor: FiscalSupervisor
  private uxSupervisor: UXSupervisor
  private totalValidations = 0
  private bridge = getAgentBridge()

  constructor() {
    this.architectureSupervisor = new ArchitectureSupervisor()
    this.fiscalSupervisor = new FiscalSupervisor()
    this.uxSupervisor = new UXSupervisor()
  }

  /**
   * Supervisa código usando todos los agentes
   */
  async superviseCode(
    request: CodeSupervisionRequest
  ): Promise<CodeSupervisionResponse> {
    this.totalValidations++

    // Consultar reglas desde Supabase (RAG)
    const rules = await this.getRulesFromRAG(request.filePath || '')

    // Ejecutar validaciones en paralelo
    const [architectureResult, fiscalResult, uxResult] = await Promise.all([
      this.architectureSupervisor.validate(request.code, request.filePath, rules),
      this.fiscalSupervisor.validate(request.code, request.filePath, rules),
      this.uxSupervisor.validate(request.code, request.filePath, rules),
    ])

    // Determinar veredicto final
    const criticalIssues: string[] = []
    const warnings: string[] = []
    const suggestions: string[] = []

    // Recolectar issues críticos
    if (!architectureResult.approved) {
      criticalIssues.push(...architectureResult.issues)
    }
    if (!fiscalResult.approved) {
      criticalIssues.push(...fiscalResult.issues)
    }
    if (!uxResult.approved) {
      warnings.push(...uxResult.issues)
    }

    // Recolectar warnings
    if (architectureResult.score < 80) {
      warnings.push(...architectureResult.issues.filter(i => !criticalIssues.includes(i)))
    }
    if (fiscalResult.score < 80) {
      warnings.push(...fiscalResult.issues.filter(i => !criticalIssues.includes(i)))
    }

    // Recolectar sugerencias
    suggestions.push(...architectureResult.suggestions || [])
    suggestions.push(...fiscalResult.suggestions || [])
    suggestions.push(...uxResult.suggestions || [])

    // Determinar veredicto
    const approved = criticalIssues.length === 0
    const verdict: 'approved' | 'rejected' | 'warning' = approved
      ? warnings.length > 0 ? 'warning' : 'approved'
      : 'rejected'

    // Si hay issues críticos y es un deploy, disparar alerta a n8n
    if (!approved && request.context?.action === 'deploy') {
      await this.triggerDeployBlock(request, criticalIssues)
    }

    // Registrar validación en logs
    await this.logValidation(request, {
      approved,
      verdict,
      architectureResult,
      fiscalResult,
      uxResult,
    })

    // Compartir validaciones con todos los agentes de Antigravity (en background)
    this.bridge.shareValidationWithAll(
      {
        fiscal: fiscalResult,
        ux: uxResult,
        architecture: architectureResult,
      },
      request.code,
      request.filePath
    ).catch(error => {
      console.warn('[CodeSupervisor] Error compartiendo validaciones con Antigravity:', error)
    })

    return {
      approved,
      verdict,
      agents: {
        architecture: {
          approved: architectureResult.approved,
          issues: architectureResult.issues,
          score: architectureResult.score,
        },
        fiscal: {
          approved: fiscalResult.approved,
          issues: fiscalResult.issues,
          score: fiscalResult.score,
        },
        ux: {
          approved: uxResult.approved,
          issues: uxResult.issues,
          score: uxResult.score,
        },
      },
      criticalIssues,
      warnings,
      suggestions,
      metadata: {
        validatedAt: new Date().toISOString(),
        rulesChecked: rules.map(r => r.name),
      },
    }
  }

  /**
   * Consulta reglas desde Supabase (RAG)
   */
  private async getRulesFromRAG(filePath: string) {
    try {
      const supabase = await getSupabaseClient()
      
      // Buscar reglas relevantes en knowledge_base
      const { data: rules } = await supabase
        .from('knowledge_base')
        .select('contenido, metadata, tipo')
        .eq('tipo', 'politica')
        .or('categoria.eq.BMAD,categoria.eq.FOCO+,categoria.eq.compliance')

      return (rules || []).map(rule => ({
        name: rule.metadata?.name || 'Regla',
        content: rule.contenido,
        type: rule.tipo,
        metadata: rule.metadata,
      }))
    } catch (error) {
      console.warn('Error consultando reglas desde RAG:', error)
      return []
    }
  }

  /**
   * Dispara alerta a n8n cuando se bloquea un deploy
   */
  private async triggerDeployBlock(
    request: CodeSupervisionRequest,
    issues: string[]
  ) {
    try {
      const orchestrator = getN8NOrchestrator()
      await orchestrator.executeWorkflow('cursor-deploy-blocked', {
        filePath: request.filePath,
        issues,
        userId: request.userId,
        context: request.context,
      })
    } catch (error) {
      console.error('Error disparando alerta de deploy bloqueado:', error)
    }
  }

  /**
   * Registra validación en logs
   */
  private async logValidation(
    request: CodeSupervisionRequest,
    result: any
  ) {
    try {
      const supabase = await getSupabaseClient()
      
      if (request.userId) {
        await supabase.from('agent_logs').insert({
          user_id: request.userId,
          tipo_evento: 'compliance_check',
          metadata: {
            event_type: 'code_supervision',
            filePath: request.filePath,
            approved: result.approved,
            verdict: result.verdict,
            agents: result,
            codeLength: request.code.length,
          },
        })
      }
    } catch (error) {
      console.warn('Error registrando validación:', error)
    }
  }

  /**
   * Obtiene estado del supervisor
   */
  async getStatus(): Promise<SupervisorStatus> {
    return {
      active: true,
      agents: {
        architecture: this.architectureSupervisor.isActive(),
        fiscal: this.fiscalSupervisor.isActive(),
        ux: this.uxSupervisor.isActive(),
      },
      totalValidations: this.totalValidations,
    }
  }
}

/**
 * Instancia singleton
 */
let supervisorInstance: CodeSupervisor | null = null

export function getCodeSupervisor(): CodeSupervisor {
  if (!supervisorInstance) {
    supervisorInstance = new CodeSupervisor()
  }
  return supervisorInstance
}



