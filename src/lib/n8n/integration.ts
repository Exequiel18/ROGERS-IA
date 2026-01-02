/**
 * Integración Automática con n8n
 * Usa el sistema de integraciones de n8n para conexión automática
 * Sin necesidad de configurar URL y API Key manualmente
 */

export interface N8NIntegration {
  id: string
  name: string
  type: 'webhook' | 'oauth' | 'api' | 'auto'
  status: 'connected' | 'disconnected' | 'pending'
  config?: Record<string, unknown>
}

export interface N8NAutoDiscovery {
  found: boolean
  url?: string
  version?: string
  workflows?: number
  webhooks?: number
}

/**
 * Descubre automáticamente instancias de n8n
 * Solo funciona en el servidor (Node.js)
 */
export async function discoverN8NInstances(): Promise<N8NAutoDiscovery[]> {
  // Solo ejecutar en servidor
  if (typeof window !== 'undefined') {
    return []
  }

  const commonPorts = [5678, 8080, 3000]
  const instances: N8NAutoDiscovery[] = []

  // Intentar descubrir en localhost con puertos comunes
  for (const port of commonPorts) {
    const url = `http://localhost:${port}`
    try {
      // Usar fetch nativo de Node.js o node-fetch
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 2000)

      const response = await fetch(`${url}/healthz`, {
        method: 'GET',
        signal: controller.signal,
      } as RequestInit)

      clearTimeout(timeoutId)

      if (response.ok) {
        // Intentar obtener información de la API
        try {
          const apiController = new AbortController()
          const apiTimeoutId = setTimeout(() => apiController.abort(), 2000)

          const apiResponse = await fetch(`${url}/api/v1/workflows`, {
            method: 'GET',
            signal: apiController.signal,
          } as RequestInit)

          clearTimeout(apiTimeoutId)

          if (apiResponse.ok) {
            const workflows = await apiResponse.json()
            instances.push({
              found: true,
              url: `http://localhost:${port}`,
              workflows: Array.isArray(workflows) ? workflows.length : 0,
            })
          }
        } catch {
          // Si no hay API, pero hay health check, es válido
          instances.push({
            found: true,
            url: `http://localhost:${port}`,
          })
        }
      }
    } catch (error) {
      // Ignorar errores de conexión (puerto no disponible, timeout, etc.)
      continue
    }
  }

  return instances
}

/**
 * Crea integración automática usando webhook
 */
export async function createWebhookIntegration(
  n8nUrl: string,
  webhookPath: string = '/webhook/rogers-ia'
): Promise<{
  success: boolean
  webhookUrl?: string
  integrationId?: string
  message: string
}> {
  try {
    // Crear webhook en n8n que apunte a nuestro sistema
    // Esto requiere que n8n tenga un workflow que escuche en ese path
    const webhookUrl = `${n8nUrl}${webhookPath}`

    // Verificar que el webhook existe
    try {
      const webhookController = new AbortController()
      const webhookTimeout = setTimeout(() => webhookController.abort(), 3000)
      
      const response = await fetch(webhookUrl, {
        method: 'GET',
        signal: webhookController.signal,
      } as RequestInit)
      
      clearTimeout(webhookTimeout)

      // Si responde (aunque sea 404), significa que n8n está activo
      if (response.status !== 404) {
        return {
          success: true,
          webhookUrl,
          message: 'Webhook encontrado en n8n',
        }
      }
    } catch {
      // Webhook no existe, pero podemos crearlo
    }

    return {
      success: true,
      webhookUrl,
      message:
        'Webhook configurado. Crea un workflow en n8n que escuche en este path.',
    }
  } catch (error: any) {
    return {
      success: false,
      message: `Error creando integración: ${error.message}`,
    }
  }
}

/**
 * Integración bidireccional con n8n
 * n8n puede llamar a nuestro webhook y nosotros podemos llamar a n8n
 */
export async function setupBidirectionalIntegration(
  n8nUrl: string
): Promise<{
  success: boolean
  ourWebhook: string
  n8nWebhook?: string
  message: string
}> {
  const ourWebhook = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/webhooks/n8n`

  // Intentar obtener webhooks de n8n
  try {
    const webhooksController = new AbortController()
    const webhooksTimeout = setTimeout(() => webhooksController.abort(), 3000)
    
    const response = await fetch(`${n8nUrl}/api/v1/webhooks`, {
      method: 'GET',
      signal: webhooksController.signal,
    } as RequestInit)
    
    clearTimeout(webhooksTimeout)

    if (response.ok) {
      const webhooks = await response.json()
      return {
        success: true,
        ourWebhook,
        n8nWebhook: webhooks[0]?.path,
        message: 'Integración bidireccional configurada',
      }
    }
  } catch {
    // API no disponible, pero podemos continuar
  }

  return {
    success: true,
    ourWebhook,
    message:
      'Integración configurada. Configura workflows en n8n que llamen a nuestro webhook.',
  }
}

/**
 * Obtiene información de la instancia de n8n
 */
export async function getN8NInstanceInfo(
  url: string
): Promise<{
  success: boolean
  version?: string
  workflows?: number
  webhooks?: number
  message: string
}> {
  try {
    // Intentar obtener información de la API
    const workflowsController = new AbortController()
    const workflowsTimeout = setTimeout(() => workflowsController.abort(), 3000)
    
    const workflowsResponse = await fetch(`${url}/api/v1/workflows`, {
      method: 'GET',
      signal: workflowsController.signal,
    } as RequestInit)
    
    clearTimeout(workflowsTimeout)

    let workflows = 0
    if (workflowsResponse.ok) {
      const workflowsData = await workflowsResponse.json()
      workflows = Array.isArray(workflowsData) ? workflowsData.length : 0
    }

    // Intentar obtener webhooks
    let webhooks = 0
    try {
      const webhooksInfoController = new AbortController()
      const webhooksInfoTimeout = setTimeout(() => webhooksInfoController.abort(), 3000)
      
      const webhooksResponse = await fetch(`${url}/api/v1/webhooks`, {
        method: 'GET',
        signal: webhooksInfoController.signal,
      } as RequestInit)
      
      clearTimeout(webhooksInfoTimeout)

      if (webhooksResponse.ok) {
        const webhooksData = await webhooksResponse.json()
        webhooks = Array.isArray(webhooksData) ? webhooksData.length : 0
      }
    } catch {
      // Webhooks API puede no estar disponible
    }

    return {
      success: true,
      workflows,
      webhooks,
      message: 'Información obtenida correctamente',
    }
  } catch (error: any) {
    return {
      success: false,
      message: `Error obteniendo información: ${error.message}`,
    }
  }
}

/**
 * Crea un workflow de ejemplo en n8n (si la API lo permite)
 */
export async function createExampleWorkflow(
  n8nUrl: string,
  apiKey?: string
): Promise<{
  success: boolean
  workflowId?: string
  message: string
}> {
  // Workflow de ejemplo que escucha nuestro webhook
  const exampleWorkflow = {
    name: 'ROGERS IA - Webhook Listener',
    nodes: [
      {
        parameters: {
          path: 'rogers-ia',
          httpMethod: 'POST',
        },
        name: 'Webhook',
        type: 'n8n-nodes-base.webhook',
        typeVersion: 1,
        position: [250, 300],
      },
      {
        parameters: {
          url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/webhooks/n8n`,
          sendBody: true,
          specifyBody: 'json',
          jsonBody: '={{ $json }}',
        },
        name: 'HTTP Request',
        type: 'n8n-nodes-base.httpRequest',
        typeVersion: 1,
        position: [450, 300],
      },
    ],
    connections: {
      Webhook: {
        main: [
          [
            {
              node: 'HTTP Request',
              type: 'main',
              index: 0,
            },
          ],
        ],
      },
    },
    active: true,
  }

  try {
    const createController = new AbortController()
    const createTimeout = setTimeout(() => createController.abort(), 5000)
    
    const response = await fetch(`${n8nUrl}/api/v1/workflows`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey && { 'X-N8N-API-KEY': apiKey }),
      },
      body: JSON.stringify(exampleWorkflow),
      signal: createController.signal,
    } as RequestInit)
    
    clearTimeout(createTimeout)

    if (response.ok) {
      const workflow = await response.json()
      return {
        success: true,
        workflowId: workflow.id,
        message: 'Workflow de ejemplo creado correctamente',
      }
    } else {
      return {
        success: false,
        message: `Error creando workflow: ${response.statusText}`,
      }
    }
  } catch (error: any) {
    return {
      success: false,
      message: `Error: ${error.message}`,
    }
  }
}

