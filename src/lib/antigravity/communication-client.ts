/**
 * Cliente de Comunicación con Antigravity
 * Permite que Cursor se comunique bidireccionalmente con Antigravity y sus sub-agentes
 */

const ANTIGRAVITY_API_URL = process.env.NEXT_PUBLIC_APP_URL 
  ? `${process.env.NEXT_PUBLIC_APP_URL}/api/antigravity/communicate`
  : 'http://localhost:3000/api/antigravity/communicate'

export interface AntigravityAgent {
  id: 'wizard_fiscal' | 'vigilante_ux' | 'guardian_arquitectura'
  name: string
  role: string
  capabilities: string[]
}

export interface CommunicationMessage {
  from: 'cursor' | 'user' | 'antigravity' | AntigravityAgent['id']
  to: 'cursor' | 'user' | 'antigravity' | AntigravityAgent['id'] | 'all'
  type: 'suggestion' | 'question' | 'idea' | 'feedback' | 'approval' | 'rejection'
  content: string
  context?: Record<string, unknown>
  priority?: 'low' | 'medium' | 'high' | 'critical'
}

export class AntigravityCommunicationClient {
  /**
   * Envía un mensaje a Antigravity o sus sub-agentes
   */
  async sendMessage(message: CommunicationMessage): Promise<{
    success: boolean
    response?: unknown
    error?: string
  }> {
    try {
      const response = await fetch(ANTIGRAVITY_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...message,
          timestamp: new Date().toISOString(),
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      return {
        success: true,
        response: data,
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      }
    }
  }

  /**
   * Consulta mensajes de Antigravity
   */
  async getMessages(from?: AntigravityAgent['id'], limit = 10): Promise<{
    success: boolean
    messages?: unknown[]
    error?: string
  }> {
    try {
      const params = new URLSearchParams()
      if (from) params.append('from', from)
      params.append('limit', limit.toString())

      const response = await fetch(`${ANTIGRAVITY_API_URL}?${params.toString()}`)

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      return {
        success: true,
        messages: data.messages || [],
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      }
    }
  }

  /**
   * Envía una idea a Antigravity para colaboración
   */
  async shareIdea(
    idea: string,
    context?: Record<string, unknown>
  ): Promise<boolean> {
    const result = await this.sendMessage({
      from: 'cursor',
      to: 'antigravity',
      type: 'idea',
      content: idea,
      context,
      priority: 'high',
    })

    return result.success
  }

  /**
   * Pregunta a un agente específico
   */
  async askAgent(
    agentId: AntigravityAgent['id'],
    question: string,
    context?: Record<string, unknown>
  ): Promise<{
    success: boolean
    response?: unknown
    error?: string
  }> {
    return await this.sendMessage({
      from: 'cursor',
      to: agentId,
      type: 'question',
      content: question,
      context,
      priority: 'medium',
    })
  }

  /**
   * Solicita feedback sobre código
   */
  async requestFeedback(
    code: string,
    filePath: string,
    agentId?: AntigravityAgent['id']
  ): Promise<{
    success: boolean
    feedback?: unknown
  }> {
    return await this.sendMessage({
      from: 'cursor',
      to: agentId || 'antigravity',
      type: 'feedback',
      content: 'Solicito feedback sobre este código',
      context: {
        code,
        filePath,
      },
      priority: 'high',
    })
  }
}

/**
 * Instancia singleton del cliente
 */
let communicationClientInstance: AntigravityCommunicationClient | null = null

export function getAntigravityCommunicationClient(): AntigravityCommunicationClient {
  if (!communicationClientInstance) {
    communicationClientInstance = new AntigravityCommunicationClient()
  }
  return communicationClientInstance
}

/**
 * Agentes disponibles de Antigravity
 */
export const ANTIGRAVITY_AGENTS: AntigravityAgent[] = [
  {
    id: 'wizard_fiscal',
    name: 'Wizard Fiscal',
    role: 'Especialista en compliance fiscal y protección de ROI',
    capabilities: [
      'Validar comisión Mercado Pago (3.5%)',
      'Verificar compliance AFIP/ARCA',
      'Proteger margen de ganancia',
      'Detectar cálculos incorrectos de ROI',
    ],
  },
  {
    id: 'vigilante_ux',
    name: 'Vigilante UX',
    role: 'Especialista en accesibilidad y experiencia de usuario',
    capabilities: [
      'Validar botones accesibles (56dp mínimo)',
      'Detectar uso de negro puro (#000000)',
      'Verificar TTFV < 3 minutos',
      'Optimizar formularios y wizards',
    ],
  },
  {
    id: 'guardian_arquitectura',
    name: 'Guardián Arquitectura',
    role: 'Especialista en arquitectura BMAD y modularidad',
    capabilities: [
      'Validar límite de 500 líneas por archivo',
      'Verificar estructura /src',
      'Detectar exceso de "any"',
      'Fracturar archivos grandes',
    ],
  },
]





