/**
 * Webhook de Vercel para sincronización automática
 * POST /api/vercel/webhook
 * Recibe eventos de Vercel y reacciona automáticamente
 */

import { NextRequest, NextResponse } from 'next/server'
import { getVercelAutoSync } from '@/lib/integrations/vercel/auto-sync'

/**
 * Procesa webhook de Vercel
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, payload } = body

    // Verificar que viene de Vercel (opcional, pero recomendado)
    const signature = request.headers.get('x-vercel-signature')
    // En producción, verificar signature aquí

    const projectId = payload?.project?.id || process.env.VERCEL_PROJECT_ID || 'prj_AUjtJJtl3Z1igsUWU6NLYGJ59zJU'
    const sync = getVercelAutoSync(projectId)

    switch (type) {
      case 'deployment.created':
        // Deployment creado, monitorear
        console.log('Deployment creado:', payload.deployment?.id)
        break

      case 'deployment.error':
        // Error en deployment, intentar solucionar
        console.log('Error en deployment:', payload.deployment?.id)
        if (payload.deployment?.id) {
          const fixResult = await sync.detectAndFixErrors(payload.deployment.id)
          console.log('Errores detectados:', fixResult.errors)
          console.log('Fixes sugeridos:', fixResult.fixes)
        }
        break

      case 'deployment.succeeded':
        // Deployment exitoso
        console.log('Deployment exitoso:', payload.deployment?.url)
        break

      default:
        console.log('Evento no manejado:', type)
    }

    return NextResponse.json({
      success: true,
      processed: true,
      type,
    })
  } catch (error: any) {
    console.error('Error procesando webhook:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    )
  }
}

/**
 * GET para verificar que el webhook está activo
 */
export async function GET() {
  return NextResponse.json({
    status: 'active',
    message: 'Webhook de Vercel activo',
    endpoint: '/api/vercel/webhook',
  })
}












