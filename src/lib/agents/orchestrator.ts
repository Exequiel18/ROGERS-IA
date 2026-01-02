/**
 * Orquestador Central
 * Coordina todos los agentes y ejecuta tareas en modo Autopiloto
 */

import type { Agent, AgentTask, AgentResult, OrchestratorState } from './types'
import { ArchitectAgent } from './architect-agent'
import { DeveloperAgent } from './developer-agent'
import { ComplianceAgent } from './compliance-agent'
import { TreasurerAgent } from './treasurer-agent'
import { MarketingAgent } from './marketing-agent'
import { getAITPStrategist } from './config/aitp-strategist'
import { getBMADEnforcer } from './config/bmad-enforcer'
import { getOutcomeBasedAgent } from './config/outcome-based-agent'
import { getMarketingAuthorityAgent } from './config/marketing-authority'
import { getValueAuditorAgent } from './aitp/value-auditor'
import { getProactiveOperatorAgent } from './aitp/proactive-operator'

export class AgentOrchestrator {
  private state: OrchestratorState

  constructor() {
    // Inicializar agentes
    const agents = new Map<Agent['role'], Agent>()
    agents.set('architect', new ArchitectAgent())
    agents.set('developer', new DeveloperAgent())
    agents.set('compliance', new ComplianceAgent())
    agents.set('treasurer', new TreasurerAgent())
    agents.set('marketing', new MarketingAgent())

    this.state = {
      agents,
      tasks: [],
      results: [],
    }
  }

  /**
   * Agrega una tarea a la cola
   */
  addTask(task: AgentTask): void {
    this.state.tasks.push(task)
  }

  /**
   * Agrega múltiples tareas
   */
  addTasks(tasks: AgentTask[]): void {
    this.state.tasks.push(...tasks)
  }

  /**
   * Ejecuta todas las tareas en orden (respetando dependencias)
   */
  async executeAll(): Promise<AgentResult[]> {
    const results: AgentResult[] = []

    // Ordenar tareas por dependencias (usando Agente Arquitecto)
    const architect = this.state.agents.get('architect')
    if (!architect) {
      throw new Error('Agente Arquitecto no encontrado')
    }

    const orderedTasks = this.orderTasksByDependencies(this.state.tasks)

    // Ejecutar cada tarea
    for (const task of orderedTasks) {
      const agent = this.state.agents.get(task.agentRole)
      if (!agent) {
        results.push({
          taskId: task.id,
          agentRole: task.agentRole,
          status: 'error',
          error: `Agente ${task.agentRole} no encontrado`,
        })
        continue
      }

      this.state.currentTask = task

      try {
        // Intentar usar agentes especializados primero
        let result: AgentResult

        // Agente Auditor de Valor (Pre-venta Estratégica)
        if (task.metadata?.action?.startsWith('perform-value-audit')) {
          const { getValueAuditorAgent } = await import('./aitp/value-auditor')
          const auditor = getValueAuditorAgent()
          result = await auditor.executeTask(task)
        }
        // Agente Estratega (AITP) - AI Audit y Exploration Milestones
        else if (task.metadata?.action?.startsWith('execute-ai-audit') || task.metadata?.action?.startsWith('identify-milestones')) {
          const { getAITPStrategist } = await import('./config/aitp-strategist')
          const strategist = getAITPStrategist()
          result = await strategist.executeTask(task)
        }
        // Agente Operador Proactivo (Service-as-a-Software)
        else if (task.metadata?.action?.startsWith('detect-and-close-sale')) {
          const { getProactiveOperatorAgent } = await import('./aitp/proactive-operator')
          const operator = getProactiveOperatorAgent()
          result = await operator.executeTask(task)
        }
        // BMAD Enforcer - Validación de 500 líneas
        else if (task.metadata?.action?.startsWith('validate-file') || task.metadata?.action?.startsWith('fracture-file') || task.metadata?.action?.startsWith('check-guardrails')) {
          const { getBMADEnforcer } = await import('./config/bmad-enforcer')
          const enforcer = getBMADEnforcer()
          result = await enforcer.executeTask(task)
        }
        // Outcome-Based Agent - Monetización por Unidades de Valor
        else if (task.metadata?.action?.startsWith('create-value-unit') || task.metadata?.action?.startsWith('calculate-pricing') || task.metadata?.action?.startsWith('generate-invoice')) {
          const { getOutcomeBasedAgent } = await import('./config/outcome-based-agent')
          const outcomeAgent = getOutcomeBasedAgent()
          result = await outcomeAgent.executeTask(task)
        }
        // Marketing Authority - Guiones para avatar holograma
        else if (task.metadata?.action?.startsWith('generate-hologram-script') || task.metadata?.action?.startsWith('identify-conversion-opportunities') || task.metadata?.action?.startsWith('build-own-audience')) {
          const { getMarketingAuthorityAgent } = await import('./config/marketing-authority')
          const marketingAgent = getMarketingAuthorityAgent()
          result = await marketingAgent.executeTask(task)
        }
        // Intentar usar ejecutor de despliegue
        else {
          try {
            const { executeDeploymentTask } = await import('./deployment-executor')
            // Solo usar si es tarea de despliegue
            if (task.metadata?.action?.startsWith('deploy-') || task.metadata?.action?.startsWith('verify-') || task.metadata?.action?.startsWith('validate-')) {
              result = await executeDeploymentTask(task)
            } else {
              // Intentar ejecutor de construcción
              try {
                const { executeBuildTask } = await import('./build-executor')
                result = await executeBuildTask(task)
              } catch {
                // Fallback a ejecución normal del agente
                result = await agent.execute(task)
              }
            }
          } catch {
            // Intentar ejecutor de construcción
            try {
              const { executeBuildTask } = await import('./build-executor')
              result = await executeBuildTask(task)
            } catch {
              // Fallback a ejecución normal del agente
              result = await agent.execute(task)
            }
          }
        }
        results.push(result)

        // Validar BMAD si se crearon archivos
        if (result.filesCreated) {
          for (const filePath of result.filesCreated) {
            // TODO: Contar líneas reales del archivo
            // Por ahora, validamos con líneas estimadas
            if (result.linesOfCode) {
              const bmadValid = agent.validateBMAD(filePath, result.linesOfCode)
              if (!bmadValid) {
                console.warn(`⚠️ Archivo ${filePath} puede violar BMAD`)
              }
            }
          }
        }
      } catch (error: any) {
        results.push({
          taskId: task.id,
          agentRole: task.agentRole,
          status: 'error',
          error: error.message,
        })
      }
    }

    this.state.results = results
    this.state.currentTask = undefined

    return results
  }

  /**
   * Ejecuta una tarea específica
   */
  async executeTask(taskId: string): Promise<AgentResult | null> {
    const task = this.state.tasks.find((t) => t.id === taskId)
    if (!task) {
      return null
    }

    const agent = this.state.agents.get(task.agentRole)
    if (!agent) {
      return {
        taskId: task.id,
        agentRole: task.agentRole,
        status: 'error',
        error: `Agente ${task.agentRole} no encontrado`,
      }
    }

    this.state.currentTask = task
    const result = await agent.execute(task)
    this.state.results.push(result)
    this.state.currentTask = undefined

    return result
  }

  /**
   * Obtiene el estado actual del orquestador
   */
  getState(): OrchestratorState {
    return { ...this.state }
  }

  /**
   * Obtiene un agente específico
   */
  getAgent(role: Agent['role']): Agent | undefined {
    return this.state.agents.get(role)
  }

  /**
   * Ordena tareas por dependencias (topological sort)
   */
  private orderTasksByDependencies(tasks: AgentTask[]): AgentTask[] {
    const taskMap = new Map(tasks.map((t) => [t.id, t]))
    const ordered: AgentTask[] = []
    const visited = new Set<string>()
    const visiting = new Set<string>()

    const visit = (task: AgentTask) => {
      if (visiting.has(task.id)) {
        throw new Error(`Circular dependency detected: ${task.id}`)
      }

      if (visited.has(task.id)) {
        return
      }

      visiting.add(task.id)

      if (task.dependencies) {
        for (const depId of task.dependencies) {
          const dep = taskMap.get(depId)
          if (dep) {
            visit(dep)
          }
        }
      }

      visiting.delete(task.id)
      visited.add(task.id)
      ordered.push(task)
    }

    for (const task of tasks) {
      if (!visited.has(task.id)) {
        visit(task)
      }
    }

    return ordered
  }

  /**
   * Genera un reporte de ejecución
   */
  generateReport(): {
    totalTasks: number
    completed: number
    errors: number
    bmadCompliant: number
    results: AgentResult[]
  } {
    const results = this.state.results
    const completed = results.filter((r) => r.status === 'completed').length
    const errors = results.filter((r) => r.status === 'error').length
    const bmadCompliant = results.filter((r) => r.bmadCompliant).length

    return {
      totalTasks: this.state.tasks.length,
      completed,
      errors,
      bmadCompliant,
      results,
    }
  }
}

/**
 * Instancia singleton del orquestador
 */
let orchestratorInstance: AgentOrchestrator | null = null

export function getOrchestrator(): AgentOrchestrator {
  if (!orchestratorInstance) {
    orchestratorInstance = new AgentOrchestrator()
  }
  return orchestratorInstance
}

