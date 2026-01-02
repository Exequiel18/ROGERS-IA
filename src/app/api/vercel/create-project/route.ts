/**
 * API para crear proyecto en Vercel
 * POST /api/vercel/create-project
 * Crea el proyecto Rogers IA en Vercel automáticamente
 */

import { NextRequest, NextResponse } from 'next/server'
import { getVercelProjectCreator } from '@/lib/integrations/vercel/project-creator'

/**
 * Crea o configura el proyecto en Vercel
 */
export async function POST(request: NextRequest) {
  try {
    const creator = getVercelProjectCreator()
    const result = await creator.setupRogersIA()

    if (result.success) {
      return NextResponse.json({
        success: true,
        project: {
          id: result.projectId,
          url: result.url,
        },
        message: result.message,
        nextSteps: [
          '1. Conectar repositorio Git (opcional)',
          '2. Configurar variables de entorno adicionales en Vercel Dashboard',
          '3. Hacer primer deployment',
          '4. Verificar que cron jobs estén activos',
        ],
      })
    } else {
      return NextResponse.json(
        {
          success: false,
          error: result.message,
        },
        { status: 500 }
      )
    }
  } catch (error: any) {
    console.error('Error creando proyecto:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        instructions: [
          '1. Verifica que VERCEL_API_TOKEN esté configurado',
          '2. Verifica que VERCEL_TEAM_ID esté configurado',
          '3. Verifica que tengas permisos para crear proyectos',
        ],
      },
      { status: 500 }
    )
  }
}

/**
 * GET para verificar estado del proyecto
 */
export async function GET() {
  try {
    const creator = getVercelProjectCreator()
    const exists = await creator.projectExists('rogers-ia')

    if (exists) {
      const project = await creator.getProject('rogers-ia')
      return NextResponse.json({
        exists: true,
        project: project
          ? {
              id: project.id,
              name: project.name,
              url: project.targets?.production?.url,
            }
          : null,
      })
    }

    return NextResponse.json({
      exists: false,
      message: 'Proyecto no existe. Usa POST para crearlo.',
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        exists: false,
        error: error.message,
      },
      { status: 500 }
    )
  }
}












