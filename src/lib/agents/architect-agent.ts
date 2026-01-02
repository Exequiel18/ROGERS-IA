/**
 * Agente Arquitecto (The Lead)
 * Orquesta a los demás agentes y valida cumplimiento BMAD
 */

import type { Agent, AgentTask, AgentResult } from './types'

const MAX_LINES_PER_FILE = 500
const WARNING_THRESHOLD = 400

export class ArchitectAgent implements Agent {
  role = 'architect' as const
  name = 'The Lead'
  description = 'Orquesta a los demás agentes, valida BMAD y asegura que ningún archivo supere 500 líneas'

  capabilities = [
    'Validar cumplimiento BMAD',
    'Orquestar tareas entre agentes',
    'Fracturar archivos que excedan límites',
    'Validar estructura modular',
    'Coordinar dependencias',
  ]

  /**
   * Valida que un archivo cumpla con BMAD
   */
  validateBMAD(filePath: string, lineCount: number): boolean {
    if (lineCount > MAX_LINES_PER_FILE) {
      console.error(
        `❌ BMAD VIOLATION: ${filePath} tiene ${lineCount} líneas (máximo: ${MAX_LINES_PER_FILE})`
      )
      return false
    }

    if (lineCount > WARNING_THRESHOLD) {
      console.warn(
        `⚠️ BMAD WARNING: ${filePath} tiene ${lineCount} líneas (considerar fracturar si alcanza ${MAX_LINES_PER_FILE})`
      )
    }

    return true
  }

  /**
   * Ejecuta tareas de arquitectura
   */
  async execute(task: AgentTask): Promise<AgentResult> {
    const { description, metadata } = task

    try {
      // Validar estructura del proyecto
      if (description.includes('validate') || description.includes('validar')) {
        return await this.validateProjectStructure(metadata)
      }

      // Fracturar archivo grande
      if (description.includes('fracture') || description.includes('fracturar')) {
        return await this.fractureLargeFile(metadata)
      }

      // Orquestar tareas
      if (description.includes('orchestrate') || description.includes('orquestar')) {
        return await this.orchestrateTasks(metadata)
      }

      return {
        taskId: task.id,
        agentRole: this.role,
        status: 'completed',
        output: { message: 'Tarea de arquitectura completada' },
        bmadCompliant: true,
      }
    } catch (error: any) {
      return {
        taskId: task.id,
        agentRole: this.role,
        status: 'error',
        error: error.message,
        bmadCompliant: false,
      }
    }
  }

  /**
   * Valida la estructura del proyecto
   */
  private async validateProjectStructure(
    metadata?: Record<string, unknown>
  ): Promise<AgentResult> {
    const violations: string[] = []
    const warnings: string[] = []

    // TODO: Implementar validación real del filesystem
    // Por ahora, retornamos estructura válida

    return {
      taskId: 'validate-structure',
      agentRole: this.role,
      status: violations.length === 0 ? 'completed' : 'error',
      output: {
        violations,
        warnings,
        structureValid: violations.length === 0,
      },
      bmadCompliant: violations.length === 0,
    }
  }

  /**
   * Fractura un archivo grande en submódulos
   */
  private async fractureLargeFile(
    metadata?: Record<string, unknown>
  ): Promise<AgentResult> {
    const filePath = metadata?.filePath as string
    const lineCount = metadata?.lineCount as number

    if (!filePath || !lineCount) {
      throw new Error('filePath y lineCount son requeridos para fracturar')
    }

    if (lineCount <= MAX_LINES_PER_FILE) {
      return {
        taskId: 'fracture-file',
        agentRole: this.role,
        status: 'completed',
        output: { message: 'Archivo no requiere fracturación' },
        bmadCompliant: true,
      }
    }

    // TODO: Implementar lógica de fracturación real
    // Por ahora, retornamos plan de fracturación

    return {
      taskId: 'fracture-file',
      agentRole: this.role,
      status: 'completed',
      output: {
        message: `Archivo ${filePath} debe fracturarse en ${Math.ceil(lineCount / MAX_LINES_PER_FILE)} submódulos`,
        suggestedModules: this.suggestModuleBreakdown(filePath),
      },
      bmadCompliant: false,
    }
  }

  /**
   * Sugiere cómo fracturar un archivo
   */
  private suggestModuleBreakdown(filePath: string): string[] {
    // Lógica básica: sugerir fracturación por responsabilidad
    if (filePath.includes('component')) {
      return [
        `${filePath.replace('.tsx', '.types.ts')}`,
        `${filePath.replace('.tsx', '.hooks.ts')}`,
        `${filePath.replace('.tsx', '.utils.ts')}`,
      ]
    }

    if (filePath.includes('lib')) {
      return [
        `${filePath.replace('.ts', '.types.ts')}`,
        `${filePath.replace('.ts', '.core.ts')}`,
        `${filePath.replace('.ts', '.helpers.ts')}`,
      ]
    }

    return [`${filePath}.part1.ts`, `${filePath}.part2.ts`]
  }

  /**
   * Orquesta tareas entre agentes
   */
  private async orchestrateTasks(
    metadata?: Record<string, unknown>
  ): Promise<AgentResult> {
    const tasks = metadata?.tasks as AgentTask[]

    if (!tasks || !Array.isArray(tasks)) {
      throw new Error('tasks es requerido y debe ser un array')
    }

    // Ordenar tareas por dependencias
    const orderedTasks = this.orderTasksByDependencies(tasks)

    return {
      taskId: 'orchestrate-tasks',
      agentRole: this.role,
      status: 'completed',
      output: {
        message: `Orquestadas ${orderedTasks.length} tareas`,
        executionOrder: orderedTasks.map((t) => t.id),
      },
      bmadCompliant: true,
    }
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
}














