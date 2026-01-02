/**
 * Creador de Proyecto en Vercel
 * Crea y configura el proyecto Rogers IA en Vercel automáticamente
 */

import { getVercelAPIClient } from './api-client'

export interface ProjectConfig {
  name: string
  framework?: string
  buildCommand?: string
  outputDirectory?: string
  installCommand?: string
  devCommand?: string
  env?: Record<string, string>
}

/**
 * Crea y configura proyecto en Vercel
 */
export class VercelProjectCreator {
  private client = getVercelAPIClient()
  private baseURL = 'https://api.vercel.com'

  /**
   * Crea un nuevo proyecto en Vercel
   */
  async createProject(config: ProjectConfig): Promise<{
    id: string
    name: string
    url: string
    createdAt: number
  }> {
    const teamId = process.env.VERCEL_TEAM_ID
    const url = teamId
      ? `${this.baseURL}/v9/projects?teamId=${teamId}`
      : `${this.baseURL}/v9/projects`

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.VERCEL_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: config.name,
        framework: config.framework || 'nextjs',
        buildCommand: config.buildCommand || 'npm run build',
        outputDirectory: config.outputDirectory || '.next',
        installCommand: config.installCommand || 'npm install',
        devCommand: config.devCommand || 'npm run dev',
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Error creando proyecto: ${response.statusText} - ${errorText}`)
    }

    const data = await response.json()
    return {
      id: data.id,
      name: data.name,
      url: data.targets?.production?.url || '',
      createdAt: data.createdAt,
    }
  }

  /**
   * Verifica si el proyecto ya existe
   */
  async projectExists(projectName: string): Promise<boolean> {
    try {
      const projects = await this.client.getProjects()
      return projects.some((p) => p.name === projectName)
    } catch (error) {
      return false
    }
  }

  /**
   * Obtiene el proyecto existente
   */
  async getProject(projectName: string) {
    const projects = await this.client.getProjects()
    return projects.find((p) => p.name === projectName)
  }

  /**
   * Configura variables de entorno en el proyecto
   */
  async setEnvironmentVariables(
    projectId: string,
    envVars: Record<string, string>
  ): Promise<void> {
    const teamId = process.env.VERCEL_TEAM_ID

    for (const [key, value] of Object.entries(envVars)) {
      const url = teamId
        ? `${this.baseURL}/v9/projects/${projectId}/env?teamId=${teamId}`
        : `${this.baseURL}/v9/projects/${projectId}/env`

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.VERCEL_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          key,
          value,
          type: 'encrypted',
          target: ['production', 'preview', 'development'],
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.warn(`Error configurando ${key}: ${errorText}`)
      }
    }
  }

  /**
   * Crea o actualiza el proyecto Rogers IA
   */
  async setupRogersIA(): Promise<{
    success: boolean
    projectId?: string
    url?: string
    message: string
  }> {
    const projectName = 'rogers-ia'

    try {
      // Verificar si ya existe
      const exists = await this.projectExists(projectName)

      if (exists) {
        const project = await this.getProject(projectName)
        if (project) {
          return {
            success: true,
            projectId: project.id,
            url: project.targets?.production?.url || '',
            message: `Proyecto ${projectName} ya existe. Usando proyecto existente.`,
          }
        }
      }

      // Crear nuevo proyecto
      const project = await this.createProject({
        name: projectName,
        framework: 'nextjs',
        buildCommand: 'npm run build',
        outputDirectory: '.next',
        installCommand: 'npm install',
        devCommand: 'npm run dev',
      })

      // Configurar variables de entorno críticas
      const criticalEnvVars: Record<string, string> = {}

      // Agregar tokens si están disponibles
      if (process.env.VERCEL_API_TOKEN) {
        criticalEnvVars.VERCEL_API_TOKEN = process.env.VERCEL_API_TOKEN
      }
      if (process.env.VERCEL_TEAM_ID) {
        criticalEnvVars.VERCEL_TEAM_ID = process.env.VERCEL_TEAM_ID
      }
      if (process.env.EXTERNAL_API_TOKEN) {
        criticalEnvVars.EXTERNAL_API_TOKEN = process.env.EXTERNAL_API_TOKEN
      }

      if (Object.keys(criticalEnvVars).length > 0) {
        await this.setEnvironmentVariables(project.id, criticalEnvVars)
      }

      return {
        success: true,
        projectId: project.id,
        url: project.url,
        message: `Proyecto ${projectName} creado exitosamente en Vercel.`,
      }
    } catch (error: any) {
      return {
        success: false,
        message: `Error configurando proyecto: ${error.message}`,
      }
    }
  }
}

/**
 * Instancia singleton
 */
let creatorInstance: VercelProjectCreator | null = null

export function getVercelProjectCreator(): VercelProjectCreator {
  if (!creatorInstance) {
    creatorInstance = new VercelProjectCreator()
  }
  return creatorInstance
}












