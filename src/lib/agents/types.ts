/**
 * Tipos para el sistema multi-agente
 * Framework Agentic AI para ROGERS IA
 */

export type AgentRole =
  | 'architect' // The Lead - Orquesta y valida BMAD
  | 'developer' // The Builder - Escribe código Next.js
  | 'compliance' // The AFIP/ARCA Officer - Wizard Fiscal
  | 'treasurer' // The Treasurer - Mercado Pago
  | 'marketing' // The Hologram Voice - Genera contenido

export type AgentStatus = 'idle' | 'working' | 'completed' | 'error'

export interface AgentTask {
  id: string
  agentRole: AgentRole
  description: string
  priority: 'high' | 'medium' | 'low'
  dependencies?: string[] // IDs de tareas que deben completarse primero
  metadata?: Record<string, unknown>
}

export interface AgentResult {
  taskId: string
  agentRole: AgentRole
  status: AgentStatus
  output?: unknown
  error?: string
  filesCreated?: string[]
  filesModified?: string[]
  linesOfCode?: number
  bmadCompliant?: boolean
}

export interface Agent {
  role: AgentRole
  name: string
  description: string
  capabilities: string[]
  execute(task: AgentTask): Promise<AgentResult>
  validateBMAD(filePath: string, lineCount: number): boolean
}

export interface OrchestratorState {
  agents: Map<AgentRole, Agent>
  tasks: AgentTask[]
  results: AgentResult[]
  currentTask?: AgentTask
}














