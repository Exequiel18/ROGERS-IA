/**
 * Cliente de Vercel API
 * Descubre y utiliza APIs de otros proyectos en tu cuenta de Vercel
 */

export interface VercelProject {
  id: string
  name: string
  accountId: string
  updatedAt: number
  createdAt: number
  targets?: {
    production?: {
      alias?: string[]
      url?: string
    }
  }
}

export interface VercelDeployment {
  id: string
  url: string
  name: string
  projectId: string
  state: 'READY' | 'BUILDING' | 'ERROR' | 'QUEUED' | 'CANCELED'
  createdAt: number
}

export interface VercelAPIEndpoint {
  projectName: string
  projectUrl: string
  endpoints: Array<{
    path: string
    method: string
    description?: string
  }>
}

/**
 * Cliente para interactuar con Vercel API
 */
export class VercelAPIClient {
  private apiToken: string
  private teamId?: string
  private baseURL = 'https://api.vercel.com'

  constructor(apiToken?: string, teamId?: string) {
    this.apiToken = apiToken || process.env.VERCEL_API_TOKEN || ''
    this.teamId = teamId || process.env.VERCEL_TEAM_ID
    
    if (!this.apiToken) {
      throw new Error('VERCEL_API_TOKEN no está configurado')
    }
  }

  /**
   * Obtiene todos los proyectos de la cuenta
   */
  async getProjects(): Promise<VercelProject[]> {
    const url = this.teamId
      ? `${this.baseURL}/v9/projects?teamId=${this.teamId}`
      : `${this.baseURL}/v9/projects`

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Error obteniendo proyectos: ${response.statusText} - ${errorText}`)
    }

    const data = await response.json()
    return data.projects || []
  }

  /**
   * Obtiene deployments de un proyecto
   */
  async getProjectDeployments(projectId: string): Promise<VercelDeployment[]> {
    const url = this.teamId
      ? `${this.baseURL}/v6/deployments?projectId=${projectId}&teamId=${this.teamId}&limit=10`
      : `${this.baseURL}/v6/deployments?projectId=${projectId}&limit=10`

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Error obteniendo deployments: ${response.statusText} - ${errorText}`)
    }

    const data = await response.json()
    return data.deployments || []
  }

  /**
   * Descubre APIs disponibles en otros proyectos
   * Busca endpoints comunes y útiles
   */
  async discoverAPIs(): Promise<VercelAPIEndpoint[]> {
    const projects = await this.getProjects()
    const discoveredAPIs: VercelAPIEndpoint[] = []

    for (const project of projects) {
      // Obtener deployment más reciente
      const deployments = await this.getProjectDeployments(project.id)
      const latestDeployment = deployments.find((d) => d.state === 'READY')

      if (latestDeployment) {
        const projectUrl = latestDeployment.url
        const endpoints = await this.discoverEndpoints(projectUrl)

        if (endpoints.length > 0) {
          discoveredAPIs.push({
            projectName: project.name,
            projectUrl,
            endpoints,
          })
        }
      }
    }

    return discoveredAPIs
  }

  /**
   * Descubre endpoints comunes en un proyecto
   */
  private async discoverEndpoints(baseUrl: string): Promise<
    Array<{ path: string; method: string; description?: string }>
  > {
    const commonEndpoints = [
      { path: '/api/health', method: 'GET', description: 'Health check' },
      { path: '/api/status', method: 'GET', description: 'System status' },
      { path: '/api/webhooks', method: 'POST', description: 'Webhooks' },
      { path: '/api/cron', method: 'POST', description: 'Cron jobs' },
      { path: '/api/agents', method: 'POST', description: 'Agents' },
      { path: '/api/ai', method: 'POST', description: 'AI endpoints' },
      { path: '/api/dashboard', method: 'GET', description: 'Dashboard data' },
      { path: '/api/analytics', method: 'GET', description: 'Analytics' },
    ]

    const discovered: Array<{ path: string; method: string; description?: string }> = []

    for (const endpoint of commonEndpoints) {
      try {
        const response = await fetch(`${baseUrl}${endpoint.path}`, {
          method: endpoint.method,
          headers: {
            'Content-Type': 'application/json',
          },
        })

        // Si responde (incluso con error), el endpoint existe
        if (response.status !== 404) {
          discovered.push(endpoint)
        }
      } catch (error) {
        // Ignorar errores de conexión
      }
    }

    return discovered
  }

  /**
   * Llama a una API de otro proyecto
   */
  async callExternalAPI(
    projectUrl: string,
    endpoint: string,
    options: {
      method?: string
      body?: unknown
      headers?: Record<string, string>
    } = {}
  ): Promise<unknown> {
    const response = await fetch(`${projectUrl}${endpoint}`, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    })

    if (!response.ok) {
      throw new Error(`Error llamando API: ${response.statusText}`)
    }

    return response.json()
  }
}

/**
 * Instancia singleton del cliente
 */
let vercelClientInstance: VercelAPIClient | null = null

export function getVercelAPIClient(): VercelAPIClient {
  if (!vercelClientInstance) {
    vercelClientInstance = new VercelAPIClient(
      process.env.VERCEL_API_TOKEN,
      process.env.VERCEL_TEAM_ID
    )
  }
  return vercelClientInstance
}

