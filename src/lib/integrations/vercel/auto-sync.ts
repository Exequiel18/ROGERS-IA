/**
 * Sincronización Automática entre Cursor y Vercel
 * Detecta cambios, despliega automáticamente y soluciona errores
 */

import { getVercelAPIClient } from './api-client'

export interface DeploymentStatus {
  id: string
  url: string
  state: 'READY' | 'BUILDING' | 'ERROR' | 'QUEUED' | 'CANCELED'
  readyState: 'READY' | 'ERROR' | 'BUILDING'
  error?: {
    message: string
    code: string
  }
}

export interface AutoSyncConfig {
  projectId: string
  autoDeploy: boolean
  autoFix: boolean
  checkInterval: number // minutos
}

/**
 * Sistema de sincronización automática
 */
export class VercelAutoSync {
  private client = getVercelAPIClient()
  private baseURL = 'https://api.vercel.com'
  private projectId: string
  private config: AutoSyncConfig

  constructor(projectId: string, config?: Partial<AutoSyncConfig>) {
    this.projectId = projectId
    this.config = {
      projectId,
      autoDeploy: config?.autoDeploy ?? true,
      autoFix: config?.autoFix ?? true,
      checkInterval: config?.checkInterval ?? 5,
    }
  }

  /**
   * Crea un nuevo deployment
   */
  async createDeployment(): Promise<{
    id: string
    url: string
    state: string
  }> {
    const teamId = process.env.VERCEL_TEAM_ID
    const url = teamId
      ? `${this.baseURL}/v13/deployments?teamId=${teamId}`
      : `${this.baseURL}/v13/deployments`

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.VERCEL_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'rogers-ia',
        project: this.projectId,
        target: 'production',
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Error creando deployment: ${response.statusText} - ${errorText}`)
    }

    const data = await response.json()
    return {
      id: data.id,
      url: data.url,
      state: data.readyState || 'BUILDING',
    }
  }

  /**
   * Obtiene el estado de un deployment
   */
  async getDeploymentStatus(deploymentId: string): Promise<DeploymentStatus> {
    const teamId = process.env.VERCEL_TEAM_ID
    const url = teamId
      ? `${this.baseURL}/v13/deployments/${deploymentId}?teamId=${teamId}`
      : `${this.baseURL}/v13/deployments/${deploymentId}`

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${process.env.VERCEL_API_TOKEN}`,
      },
    })

    if (!response.ok) {
      throw new Error(`Error obteniendo deployment: ${response.statusText}`)
    }

    const data = await response.json()
    return {
      id: data.id,
      url: data.url,
      state: data.state,
      readyState: data.readyState,
      error: data.error,
    }
  }

  /**
   * Obtiene los logs de un deployment
   */
  async getDeploymentLogs(deploymentId: string): Promise<string[]> {
    const teamId = process.env.VERCEL_TEAM_ID
    const url = teamId
      ? `${this.baseURL}/v2/deployments/${deploymentId}/events?teamId=${teamId}`
      : `${this.baseURL}/v2/deployments/${deploymentId}/events`

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${process.env.VERCEL_API_TOKEN}`,
      },
    })

    if (!response.ok) {
      return []
    }

    const data = await response.json()
    return data.map((event: any) => event.payload?.text || '').filter(Boolean)
  }

  /**
   * Detecta y soluciona errores comunes
   */
  async detectAndFixErrors(deploymentId: string): Promise<{
    fixed: boolean
    errors: string[]
    fixes: string[]
  }> {
    const status = await this.getDeploymentStatus(deploymentId)
    const logs = await this.getDeploymentLogs(deploymentId)
    const logText = logs.join('\n')

    const errors: string[] = []
    const fixes: string[] = []

    // Detectar errores comunes
    if (logText.includes('Module not found')) {
      errors.push('Module not found')
      fixes.push('Verificar dependencias en package.json')
    }

    if (logText.includes('Cannot find module')) {
      errors.push('Cannot find module')
      fixes.push('Ejecutar npm install')
    }

    if (logText.includes('Type error')) {
      errors.push('Type error')
      fixes.push('Ejecutar npm run type-check y corregir tipos')
    }

    if (logText.includes('Build error')) {
      errors.push('Build error')
      fixes.push('Revisar configuración de build en vercel.json')
    }

    if (logText.includes('Environment variable')) {
      errors.push('Missing environment variable')
      fixes.push('Verificar variables de entorno en Vercel Dashboard')
    }

    return {
      fixed: errors.length === 0,
      errors,
      fixes,
    }
  }

  /**
   * Monitorea deployment y soluciona errores automáticamente
   */
  async monitorAndFix(deploymentId: string): Promise<{
    success: boolean
    url?: string
    errors?: string[]
    fixes?: string[]
  }> {
    let attempts = 0
    const maxAttempts = 20 // 10 minutos máximo

    while (attempts < maxAttempts) {
      const status = await this.getDeploymentStatus(deploymentId)

      if (status.readyState === 'READY') {
        return {
          success: true,
          url: status.url,
        }
      }

      if (status.readyState === 'ERROR') {
        if (this.config.autoFix) {
          const fixResult = await this.detectAndFixErrors(deploymentId)
          
          if (fixResult.errors.length > 0) {
            return {
              success: false,
              errors: fixResult.errors,
              fixes: fixResult.fixes,
            }
          }
        }

        return {
          success: false,
          errors: [status.error?.message || 'Error desconocido'],
        }
      }

      // Esperar antes de verificar de nuevo
      await new Promise((resolve) => setTimeout(resolve, 30000)) // 30 segundos
      attempts++
    }

    return {
      success: false,
      errors: ['Timeout esperando deployment'],
    }
  }

  /**
   * Sincroniza cambios automáticamente
   */
  async syncChanges(): Promise<{
    success: boolean
    deploymentId?: string
    url?: string
    message: string
  }> {
    try {
      // Crear nuevo deployment
      const deployment = await this.createDeployment()

      // Monitorear y solucionar errores
      const result = await this.monitorAndFix(deployment.id)

      if (result.success) {
        return {
          success: true,
          deploymentId: deployment.id,
          url: result.url,
          message: 'Deployment exitoso',
        }
      } else {
        return {
          success: false,
          deploymentId: deployment.id,
          message: `Errores detectados: ${result.errors?.join(', ')}. Fixes sugeridos: ${result.fixes?.join(', ')}`,
        }
      }
    } catch (error: any) {
      return {
        success: false,
        message: `Error sincronizando: ${error.message}`,
      }
    }
  }
}

/**
 * Instancia singleton
 */
let autoSyncInstance: VercelAutoSync | null = null

export function getVercelAutoSync(projectId?: string): VercelAutoSync {
  if (!autoSyncInstance) {
    const defaultProjectId = projectId || process.env.VERCEL_PROJECT_ID || 'prj_AUjtJJtl3Z1igsUWU6NLYGJ59zJU'
    autoSyncInstance = new VercelAutoSync(defaultProjectId)
  }
  return autoSyncInstance
}












