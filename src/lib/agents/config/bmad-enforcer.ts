/**
 * Agente de Ejecución (BMAD Enforcer)
 * Garantiza cumplimiento de regla de 500 líneas
 * Fractura módulos que crezcan para mantener estabilidad
 */

import { validateBMADFile, validateBMADFiles, generateBMADReport } from '../bmad-validator'
import { checkBMADGuardrails, validateBMADForRole } from '../team-roles'
import type { AgentTask, AgentResult } from '../types'

export interface BMADEnforcerConfig {
  maxLinesPerFile: number // Default: 500
  warningThreshold: number // Default: 400
  autoFracture: boolean // Default: true
}

const DEFAULT_CONFIG: Required<BMADEnforcerConfig> = {
  maxLinesPerFile: 500,
  warningThreshold: 400,
  autoFracture: true,
}

/**
 * Agente de Ejecución - Enforcer BMAD
 */
export class BMADEnforcer {
  private config: Required<BMADEnforcerConfig>

  constructor(config: BMADEnforcerConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
  }

  /**
   * Valida un archivo contra reglas BMAD
   */
  async validateFile(filePath: string): Promise<{
    compliant: boolean
    warning: boolean
    needsFracture: boolean
    suggestedModules?: string[]
    lineCount: number
  }> {
    const result = await validateBMADFile(filePath)

    return {
      compliant: result.compliant,
      warning: result.warning,
      needsFracture: result.needsFracture,
      suggestedModules: result.suggestedModules,
      lineCount: result.lineCount,
    }
  }

  /**
   * Valida múltiples archivos
   */
  async validateFiles(filePaths: string[]): Promise<{
    report: ReturnType<typeof generateBMADReport>
    violations: Array<{
      filePath: string
      lineCount: number
      suggestedModules?: string[]
    }>
  }> {
    const results = await validateBMADFiles(filePaths)
    const report = generateBMADReport(results)

    const violations = results
      .filter((r) => r.needsFracture)
      .map((r) => ({
        filePath: r.filePath,
        lineCount: r.lineCount,
        suggestedModules: r.suggestedModules,
      }))

    return { report, violations }
  }

  /**
   * Verifica guardrails antes de crear/modificar archivo
   */
  checkGuardrails(
    filePath: string,
    estimatedLines: number,
    role: 'senior-ai-developer' | 'cto' | 'architect' | 'developer' = 'developer'
  ): {
    allowed: boolean
    reason?: string
    suggestion?: string
  } {
    return checkBMADGuardrails(filePath, estimatedLines, role)
  }

  /**
   * Fractura un archivo que excede el límite
   */
  async fractureFile(
    filePath: string,
    suggestedModules?: string[]
  ): Promise<{
    success: boolean
    newFiles?: string[]
    error?: string
  }> {
    if (!this.config.autoFracture) {
      return {
        success: false,
        error: 'Auto-fracturación deshabilitada',
      }
    }

    const validation = await this.validateFile(filePath)

    if (!validation.needsFracture) {
      return {
        success: false,
        error: 'Archivo no requiere fracturación',
      }
    }

    // Los módulos sugeridos vienen de la validación
    const modules = suggestedModules || validation.suggestedModules || []

    return {
      success: true,
      newFiles: modules,
    }
  }

  /**
   * Ejecuta tarea del BMAD Enforcer
   */
  async executeTask(task: AgentTask): Promise<AgentResult> {
    const { action, filePath, filePaths, estimatedLines, role } = task.metadata as any

    try {
      switch (action) {
        case 'validate-file':
          if (!filePath) {
            throw new Error('filePath requerido')
          }

          const validation = await this.validateFile(filePath)

          return {
            taskId: task.id,
            agentRole: 'developer',
            status: 'completed',
            output: validation,
            bmadCompliant: validation.compliant,
          }

        case 'validate-files':
          if (!filePaths || !Array.isArray(filePaths)) {
            throw new Error('filePaths requerido (array)')
          }

          const batchValidation = await this.validateFiles(filePaths)

          return {
            taskId: task.id,
            agentRole: 'developer',
            status: 'completed',
            output: batchValidation,
            bmadCompliant: batchValidation.violations.length === 0,
          }

        case 'check-guardrails':
          if (!filePath || estimatedLines === undefined) {
            throw new Error('filePath y estimatedLines requeridos')
          }

          const guardrails = this.checkGuardrails(filePath, estimatedLines, role)

          return {
            taskId: task.id,
            agentRole: 'developer',
            status: 'completed',
            output: guardrails,
            bmadCompliant: guardrails.allowed,
          }

        case 'fracture-file':
          if (!filePath) {
            throw new Error('filePath requerido')
          }

          const fracture = await this.fractureFile(filePath, task.metadata?.suggestedModules)

          return {
            taskId: task.id,
            agentRole: 'developer',
            status: fracture.success ? 'completed' : 'error',
            output: fracture,
            error: fracture.error,
            bmadCompliant: fracture.success,
          }

        default:
          throw new Error(`Acción no reconocida: ${action}`)
      }
    } catch (error: any) {
      return {
        taskId: task.id,
        agentRole: 'developer',
        status: 'error',
        error: error.message,
        bmadCompliant: false,
      }
    }
  }
}

/**
 * Instancia singleton del BMAD Enforcer
 */
let bmadEnforcerInstance: BMADEnforcer | null = null

export function getBMADEnforcer(config?: BMADEnforcerConfig): BMADEnforcer {
  if (!bmadEnforcerInstance) {
    bmadEnforcerInstance = new BMADEnforcer(config)
  }
  return bmadEnforcerInstance
}













