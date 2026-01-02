/**
 * Cliente MCP para n8n
 * Conecta con el endpoint MCP Server de n8n
 */

const DEFAULT_MCP_ENDPOINT = 'https://exequiel999.app.n8n.cloud/mcp-server/http'

export interface MCPConfig {
  endpoint?: string
  token?: string
}

export interface MCPRequest {
  method: string
  params?: Record<string, unknown>
}

export class N8NMCPClient {
  private endpoint: string
  private token: string

  constructor(config: MCPConfig = {}) {
    this.endpoint = config.endpoint || process.env.N8N_MCP_ENDPOINT || DEFAULT_MCP_ENDPOINT
    this.token = config.token || process.env.N8N_MCP_TOKEN || ''
  }

  /**
   * Envía una solicitud al servidor MCP de n8n
   */
  async sendRequest(method: string, params?: Record<string, unknown>): Promise<any> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`
    }

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: Date.now(),
          method,
          params: params || {},
        }),
      })

      if (!response.ok) {
        throw new Error(`MCP Server error: ${response.statusText}`)
      }

      const data = await response.json()
      
      if (data.error) {
        throw new Error(`MCP Error: ${data.error.message || 'Unknown error'}`)
      }

      return data.result
    } catch (error) {
      console.error('Error enviando solicitud MCP:', error)
      throw error
    }
  }

  /**
   * Supervisa código usando el servidor MCP
   */
  async superviseCode(code: string, filePath?: string, context?: any): Promise<any> {
    return this.sendRequest('supervise_code', {
      code,
      filePath,
      context,
    })
  }

  /**
   * Obtiene estado del servidor MCP
   */
  async getStatus(): Promise<any> {
    return this.sendRequest('status')
  }

  /**
   * Lista recursos disponibles
   */
  async listResources(): Promise<any> {
    return this.sendRequest('list_resources')
  }
}

export function createN8NMCPClient(config?: MCPConfig): N8NMCPClient {
  return new N8NMCPClient(config)
}





