/**
 * API para que Cursor gestione workflows de n8n
 * Permite listar, crear, actualizar y ejecutar workflows desde Cursor
 */

import { NextRequest, NextResponse } from 'next/server'
import { createN8NClient } from '@/lib/n8n/client'
import { createN8NMCPClient } from '@/lib/n8n/mcp-client'

/**
 * Lista workflows disponibles en n8n
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const action = searchParams.get('action') || 'list'

    if (action === 'list') {
      const n8nClient = createN8NClient()
      
      try {
        const workflows = await n8nClient.getWorkflows()
        return NextResponse.json({
          success: true,
          workflows: Array.isArray(workflows) ? workflows : [],
          total: Array.isArray(workflows) ? workflows.length : 0,
        })
      } catch (error: any) {
        // Si falla, intentar con MCP
        const mcpClient = createN8NMCPClient()
        try {
          const resources = await mcpClient.listResources()
          return NextResponse.json({
            success: true,
            workflows: resources || [],
            total: Array.isArray(resources) ? resources.length : 0,
            source: 'mcp',
          })
        } catch (mcpError: any) {
          return NextResponse.json({
            success: false,
            error: 'No se pudo acceder a workflows',
            details: error.message,
          }, { status: 500 })
        }
      }
    }

    if (action === 'structure') {
      // Retornar estructura sugerida de workflows para ROGERS IA
      return NextResponse.json({
        success: true,
        structure: {
          workflows: [
            {
              name: 'cursor-code-supervisor',
              description: 'Supervisa código desde Cursor usando agentes MAS',
              triggers: ['webhook'],
              actions: ['validate', 'block-deploy', 'notify'],
            },
            {
              name: 'whatsapp-message-processor',
              description: 'Procesa mensajes de WhatsApp y responde usando RAG',
              triggers: ['webhook'],
              actions: ['process-message', 'generate-response', 'detect-intent'],
            },
            {
              name: 'payment-link-generator',
              description: 'Genera links de pago cuando se detecta intención (>70% scoring)',
              triggers: ['webhook'],
              actions: ['generate-link', 'send-whatsapp', 'track-payment'],
            },
            {
              name: 'kill-criteria-validator',
              description: 'Valida Kill Criteria y descarta leads muertos',
              triggers: ['cron'],
              schedule: '0 0 * * *', // Diario
              actions: ['validate-leads', 'discard-dead', 'update-segments'],
            },
            {
              name: 'dfe-compliance-monitor',
              description: 'Monitorea Domicilio Fiscal Electrónico y envía alertas',
              triggers: ['cron'],
              schedule: '0 10 * * 1', // Lunes 10 AM
              actions: ['check-dfe', 'send-alerts', 'update-compliance'],
            },
            {
              name: 'weekly-roi-report',
              description: 'Genera y envía reporte de ROI semanal',
              triggers: ['cron'],
              schedule: '0 9 * * 1', // Lunes 9 AM
              actions: ['calculate-roi', 'generate-report', 'send-email'],
            },
            {
              name: 'onboarding-automation',
              description: 'Automatiza onboarding de nuevos usuarios (TTFV < 3 min)',
              triggers: ['webhook'],
              actions: ['detect-business', 'configure-whatsapp', 'first-victory'],
            },
            {
              name: 'focus-sprint-manager',
              description: 'Gestiona Focus Sprints (50 min trabajo, 10 min descanso)',
              triggers: ['webhook', 'cron'],
              actions: ['start-sprint', 'block-distractions', 'track-productivity'],
            },
          ],
          connections: {
            'cursor-code-supervisor': ['whatsapp-message-processor', 'payment-link-generator'],
            'whatsapp-message-processor': ['payment-link-generator', 'kill-criteria-validator'],
            'payment-link-generator': ['weekly-roi-report'],
            'onboarding-automation': ['whatsapp-message-processor'],
          },
        },
      })
    }

    return NextResponse.json({ error: 'Acción no válida' }, { status: 400 })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Error obteniendo workflows' },
      { status: 500 }
    )
  }
}

/**
 * Crea o actualiza un workflow desde Cursor
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, workflowName, workflowData } = body

    if (action === 'create' || action === 'update') {
      // Retornar instrucciones para crear workflow
      return NextResponse.json({
        success: true,
        message: 'Workflow listo para crear en n8n',
        instructions: [
          `1. Abre n8n: https://exequiel999.app.n8n.cloud`,
          `2. Crea un nuevo workflow llamado: ${workflowName}`,
          `3. Importa la estructura desde: docs/n8n-workflows/${workflowName}.json`,
          `4. O usa el AI Workflow Builder de n8n con el prompt proporcionado`,
        ],
        workflowData,
        prompt: generateWorkflowPrompt(workflowName, workflowData),
      })
    }

    return NextResponse.json({ error: 'Acción no válida' }, { status: 400 })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Error creando workflow' },
      { status: 500 }
    )
  }
}

/**
 * Genera prompt para AI Workflow Builder de n8n
 */
function generateWorkflowPrompt(workflowName: string, data: any): string {
  const prompts: Record<string, string> = {
    'cursor-code-supervisor': `Crea un workflow de n8n para supervisar código desde Cursor AI. Debe comenzar con un nodo Webhook (POST) que reciba código en un campo 'code'. Conecta este webhook a un nodo AI Agent configurado como 'Supervisor de Código'. El agente debe tener acceso a tres herramientas: 1. HTTP Request para consultar Supabase sobre reglas de FOCO+. 2. Custom Code para validar que el código no contenga 'negro puro' (#000000). 3. OpenAI Chat Model (GPT-4o) para realizar el análisis. El flujo debe terminar con un nodo Respond to Webhook que devuelva el veredicto (Aprobado/Rechazado) con explicación técnica.`,
    
    'whatsapp-message-processor': `Crea un workflow de n8n para procesar mensajes de WhatsApp. Debe comenzar con un Webhook que reciba mensajes. Luego consulta Supabase para obtener contexto del cliente usando RAG. Usa OpenAI para generar respuesta personalizada. Finalmente envía la respuesta por WhatsApp y registra en agent_logs.`,
    
    'payment-link-generator': `Crea un workflow de n8n que detecte intención de pago (>70% scoring). Cuando se detecta, genera link de pago con Mercado Pago (restando 3.5% de comisión), envía por WhatsApp y registra en base de datos.`,
  }

  return prompts[workflowName] || `Crea un workflow de n8n llamado ${workflowName} con la siguiente funcionalidad: ${JSON.stringify(data, null, 2)}`
}





