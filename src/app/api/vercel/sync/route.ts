/**
 * API para sincronización automática con Vercel
 * POST /api/vercel/sync
 * Sincroniza cambios y despliega automáticamente
 */

import { NextRequest, NextResponse } from 'next/server'
import { getVercelAutoSync } from '@/lib/integrations/vercel/auto-sync'

/**
 * Sincroniza cambios con Vercel
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const projectId = body.projectId || process.env.VERCEL_PROJECT_ID || 'prj_AUjtJJtl3Z1igsUWU6NLYGJ59zJU'

    const sync = getVercelAutoSync(projectId)
    const result = await sync.syncChanges()

    if (result.success) {
      return NextResponse.json({
        success: true,
        deployment: {
          id: result.deploymentId,
          url: result.url,
        },
        message: result.message,
      })
    } else {
      return NextResponse.json(
        {
          success: false,
          deployment: {
            id: result.deploymentId,
          },
          message: result.message,
        },
        { status: 500 }
      )
    }
  } catch (error: any) {
    console.error('Error sincronizando:', error)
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
 * GET para verificar estado de sincronización
 */
export async function GET() {
  return NextResponse.json({
    status: 'active',
    projectId: process.env.VERCEL_PROJECT_ID || 'prj_AUjtJJtl3Z1igsUWU6NLYGJ59zJU',
    message: 'Sincronización automática activa',
  })
}












