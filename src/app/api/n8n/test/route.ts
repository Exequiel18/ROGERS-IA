import { NextRequest, NextResponse } from 'next/server'
import { createN8NClient } from '@/lib/n8n/client'

/**
 * Endpoint para probar conexión con n8n
 */
export async function POST(request: NextRequest) {
  try {
    const { apiUrl, apiKey } = await request.json()

    if (!apiUrl) {
      return NextResponse.json(
        { success: false, message: 'URL de API requerida' },
        { status: 400 }
      )
    }

    const client = createN8NClient({ apiUrl, apiKey })

    // Intentar obtener workflows (endpoint común de n8n)
    try {
      const response = await fetch(`${apiUrl}/api/v1/workflows`, {
        headers: apiKey
          ? {
              'X-N8N-API-KEY': apiKey,
            }
          : {},
      })

      if (response.ok) {
        const workflows = await response.json()
        return NextResponse.json({
          success: true,
          message: 'Conexión exitosa con n8n',
          workflows: Array.isArray(workflows) ? workflows.length : 0,
        })
      } else if (response.status === 401) {
        return NextResponse.json({
          success: false,
          message: 'API Key inválida o no autorizada',
        })
      } else {
        return NextResponse.json({
          success: false,
          message: `Error de conexión: ${response.statusText}`,
        })
      }
    } catch (error: any) {
      // Si el endpoint de workflows no existe, probar con health check
      try {
        const healthResponse = await fetch(`${apiUrl}/healthz`, {
          method: 'GET',
        })

        if (healthResponse.ok) {
          return NextResponse.json({
            success: true,
            message: 'Conexión exitosa con n8n (health check)',
            workflows: 0,
          })
        }
      } catch (healthError) {
        // Ignorar error de health check
      }

      return NextResponse.json({
        success: false,
        message: `No se pudo conectar con n8n: ${error.message}`,
      })
    }
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Error al probar conexión',
      },
      { status: 500 }
    )
  }
}














