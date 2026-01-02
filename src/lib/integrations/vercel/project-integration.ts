/**
 * Integración con otros proyectos de Vercel
 * Reutiliza APIs y funcionalidades de otros proyectos
 */

import { getVercelAPIClient, type VercelAPIEndpoint } from './api-client'

export interface IntegratedService {
  name: string
  projectUrl: string
  endpoints: string[]
  description?: string
}

/**
 * Servicios comunes que pueden estar en otros proyectos
 */
const COMMON_SERVICES = [
  {
    name: 'Analytics Service',
    endpoints: ['/api/analytics', '/api/metrics', '/api/stats'],
    description: 'Servicio de análisis y métricas',
  },
  {
    name: 'Notification Service',
    endpoints: ['/api/notifications', '/api/alerts', '/api/send'],
    description: 'Servicio de notificaciones',
  },
  {
    name: 'Storage Service',
    endpoints: ['/api/storage', '/api/files', '/api/upload'],
    description: 'Servicio de almacenamiento',
  },
  {
    name: 'Auth Service',
    endpoints: ['/api/auth', '/api/user', '/api/session'],
    description: 'Servicio de autenticación',
  },
  {
    name: 'Payment Service',
    endpoints: ['/api/payments', '/api/checkout', '/api/billing'],
    description: 'Servicio de pagos',
  },
  {
    name: 'AI Service',
    endpoints: ['/api/ai', '/api/chat', '/api/completion'],
    description: 'Servicio de IA',
  },
]

/**
 * Integra servicios de otros proyectos
 */
export class ProjectIntegration {
  private vercelClient = getVercelAPIClient()
  private cachedServices: IntegratedService[] = []

  /**
   * Descubre y cachea servicios disponibles
   */
  async discoverServices(): Promise<IntegratedService[]> {
    if (this.cachedServices.length > 0) {
      return this.cachedServices
    }

    const discoveredAPIs = await this.vercelClient.discoverAPIs()
    const services: IntegratedService[] = []

    for (const api of discoveredAPIs) {
      // Buscar servicios comunes
      for (const service of COMMON_SERVICES) {
        const matchingEndpoints = api.endpoints.filter((e) =>
          service.endpoints.some((se) => e.path.includes(se.replace('/api/', '')))
        )

        if (matchingEndpoints.length > 0) {
          services.push({
            name: service.name,
            projectUrl: api.projectUrl,
            endpoints: matchingEndpoints.map((e) => e.path),
            description: service.description,
          })
        }
      }

      // Si no coincide con servicios comunes, agregar como servicio genérico
      if (api.endpoints.length > 0) {
        services.push({
          name: `${api.projectName} API`,
          projectUrl: api.projectUrl,
          endpoints: api.endpoints.map((e) => e.path),
          description: `APIs disponibles en ${api.projectName}`,
        })
      }
    }

    this.cachedServices = services
    return services
  }

  /**
   * Llama a un servicio externo
   */
  async callService(
    serviceName: string,
    endpoint: string,
    options: {
      method?: string
      body?: unknown
      headers?: Record<string, string>
    } = {}
  ): Promise<unknown> {
    const services = await this.discoverServices()
    const service = services.find((s) => s.name === serviceName)

    if (!service) {
      throw new Error(`Servicio ${serviceName} no encontrado`)
    }

    return this.vercelClient.callExternalAPI(service.projectUrl, endpoint, options)
  }

  /**
   * Obtiene servicios disponibles para usar
   */
  async getAvailableServices(): Promise<IntegratedService[]> {
    return this.discoverServices()
  }
}

/**
 * Instancia singleton
 */
let integrationInstance: ProjectIntegration | null = null

export function getProjectIntegration(): ProjectIntegration {
  if (!integrationInstance) {
    integrationInstance = new ProjectIntegration()
  }
  return integrationInstance
}












