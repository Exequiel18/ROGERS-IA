import { NextRequest, NextResponse } from 'next/server'
import {
  setupBidirectionalIntegration,
  getN8NInstanceInfo,
  createExampleWorkflow,
} from '@/lib/n8n/integration'

/**
 * Endpoint para integrar automáticamente con n8n
 */
export async function POST(request: NextRequest) {
  try {
    const { url, apiKey, createExample } = await request.json()

    if (!url) {
      return NextResponse.json(
        { success: false, message: 'URL de n8n requerida' },
        { status: 400 }
      )
    }

    // Obtener información de la instancia
    const info = await getN8NInstanceInfo(url)

    if (!info.success) {
      return NextResponse.json({
        success: false,
        message: info.message,
      })
    }

    // Configurar integración bidireccional
    const integration = await setupBidirectionalIntegration(url)

    // Opcionalmente crear workflow de ejemplo
    let exampleWorkflow = null
    if (createExample) {
      exampleWorkflow = await createExampleWorkflow(url, apiKey)
    }

    return NextResponse.json({
      success: true,
      message: 'Integración configurada correctamente',
      details: {
        n8nUrl: url,
        ourWebhook: integration.ourWebhook,
        workflows: info.workflows,
        webhooks: info.webhooks,
        exampleWorkflow: exampleWorkflow?.workflowId,
      },
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Error configurando integración',
      },
      { status: 500 }
    )
  }
}














