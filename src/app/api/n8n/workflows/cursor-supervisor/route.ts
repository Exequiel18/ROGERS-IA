/**
 * API para gestionar el workflow de supervisión de código desde Cursor
 * Crea, actualiza y activa el workflow en n8n
 */

import { NextRequest, NextResponse } from 'next/server'
import { createN8NClient } from '@/lib/n8n/client'
import { readFileSync } from 'fs'
import { resolve } from 'path'

/**
 * Crea o actualiza el workflow de supervisión en n8n
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action = 'create' } = body

    const n8nClient = createN8NClient()
    
    // Leer workflow JSON
    const workflowPath = resolve(process.cwd(), 'docs/n8n-workflows/cursor-supervisor-workflow.json')
    const workflowJson = JSON.parse(readFileSync(workflowPath, 'utf-8'))

    if (action === 'create' || action === 'update') {
      // Crear o actualizar workflow en n8n
      // Nota: n8n API v1 no tiene endpoint directo para crear workflows
      // Necesitamos usar la API de webhooks o crear manualmente
      
      return NextResponse.json({
        success: true,
        message: 'Workflow listo para importar en n8n',
        workflow: workflowJson,
        instructions: [
          '1. Abre n8n en http://localhost:5678',
          '2. Ve a Workflows > Import from File',
          '3. Selecciona: docs/n8n-workflows/cursor-supervisor-workflow.json',
          '4. Activa el workflow',
          `5. El webhook estará disponible en: ${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/cursor/supervise`
        ],
      })
    }

    if (action === 'activate') {
      // Activar workflow (si ya existe)
      const workflowId = body.workflowId || 'cursor-supervisor'
      
      try {
        await n8nClient.executeWorkflow(workflowId, {})
        return NextResponse.json({
          success: true,
          message: 'Workflow activado',
        })
      } catch (error: any) {
        return NextResponse.json({
          success: false,
          message: 'Workflow no encontrado. Importa primero el workflow JSON.',
          error: error.message,
        }, { status: 404 })
      }
    }

    return NextResponse.json(
      { error: 'Acción no válida. Usa: create, update, o activate' },
      { status: 400 }
    )
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Error gestionando workflow' },
      { status: 500 }
    )
  }
}

/**
 * Obtiene estado del workflow
 */
export async function GET() {
  try {
    const n8nClient = createN8NClient()
    const testResult = await n8nClient.testConnection()

    return NextResponse.json({
      connected: testResult.connected,
      message: testResult.message,
      workflows: testResult.workflows,
      webhookUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/cursor/supervise`,
      instructions: [
        '1. Importa el workflow desde: docs/n8n-workflows/cursor-supervisor-workflow.json',
        '2. Configura las variables de entorno en n8n:',
        '   - NEXT_PUBLIC_SUPABASE_URL',
        '   - NEXT_PUBLIC_SUPABASE_ANON_KEY',
        '   - OPENAI_API_KEY',
        '3. Activa el workflow',
        '4. El webhook estará disponible en la URL mostrada arriba',
      ],
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Error obteniendo estado' },
      { status: 500 }
    )
  }
}





