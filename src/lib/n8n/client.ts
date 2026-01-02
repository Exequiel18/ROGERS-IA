/**
 * Cliente n8n API
 * n8n actúa como el 'capataz' que dispara campañas y valida Kill Criteria
 */

const DEFAULT_N8N_API_URL = 'http://localhost:5678'

export interface N8NConfig {
  apiUrl?: string
  apiKey?: string
}

export interface N8NWorkflowExecution {
  workflowId: string
  data?: Record<string, unknown>
}

export class N8NClient {
  private apiUrl: string
  private apiKey?: string

  constructor(config: N8NConfig = {}) {
    this.apiUrl = config.apiUrl || process.env.N8N_API_URL || DEFAULT_N8N_API_URL
    this.apiKey = config.apiKey || process.env.N8N_API_KEY
  }

  /**
   * Ejecuta un workflow de n8n
   */
  async executeWorkflow(
    workflowId: string,
    data?: Record<string, unknown>
  ): Promise<any> {
    const url = `${this.apiUrl}/api/v1/workflows/${workflowId}/execute`

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    if (this.apiKey) {
      headers['X-N8N-API-KEY'] = this.apiKey
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({ data }),
      })

      if (!response.ok) {
        throw new Error(`n8n API error: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error ejecutando workflow n8n:', error)
      throw error
    }
  }

  /**
   * Dispara una campaña de nurturing
   */
  async triggerNurturingCampaign(
    userId: string,
    clientId: string,
    campaignType: string
  ): Promise<any> {
    return this.executeWorkflow('nurturing-campaign', {
      user_id: userId,
      client_id: clientId,
      campaign_type: campaignType,
    })
  }

  /**
   * Obtiene lista de workflows disponibles
   */
  async getWorkflows(): Promise<any[]> {
    const url = `${this.apiUrl}/api/v1/workflows`

    const headers: Record<string, string> = {}

    if (this.apiKey) {
      headers['X-N8N-API-KEY'] = this.apiKey
    }

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers,
      })

      if (!response.ok) {
        throw new Error(`n8n API error: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error obteniendo workflows de n8n:', error)
      throw error
    }
  }

  /**
   * Verifica conexión con n8n
   */
  async testConnection(): Promise<{
    connected: boolean
    message: string
    workflows?: number
  }> {
    try {
      const workflows = await this.getWorkflows()
      return {
        connected: true,
        message: 'Conexión exitosa con n8n',
        workflows: Array.isArray(workflows) ? workflows.length : 0,
      }
    } catch (error: any) {
      // Intentar health check como fallback
      try {
        const healthResponse = await fetch(`${this.apiUrl}/healthz`, {
          method: 'GET',
        })

        if (healthResponse.ok) {
          return {
            connected: true,
            message: 'Conexión exitosa (health check)',
          }
        }
      } catch {
        // Ignorar error de health check
      }

      return {
        connected: false,
        message: `Error de conexión: ${error.message}`,
      }
    }
  }

  /**
   * Obtiene información de un workflow específico
   */
  async getWorkflow(workflowId: string): Promise<any> {
    const url = `${this.apiUrl}/api/v1/workflows/${workflowId}`

    const headers: Record<string, string> = {}

    if (this.apiKey) {
      headers['X-N8N-API-KEY'] = this.apiKey
    }

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers,
      })

      if (!response.ok) {
        throw new Error(`n8n API error: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error(`Error obteniendo workflow ${workflowId}:`, error)
      throw error
    }
  }
}

export function createN8NClient(config?: N8NConfig): N8NClient {
  return new N8NClient(config)
}

