/**
 * API para listar servicios disponibles de otros proyectos
 * GET /api/vercel/services
 */

import { NextRequest, NextResponse } from 'next/server'
import { getProjectIntegration } from '@/lib/integrations/vercel/project-integration'

/**
 * Lista servicios disponibles de otros proyectos
 */
export async function GET(request: NextRequest) {
  try {
    const integration = getProjectIntegration()
    const services = await integration.getAvailableServices()

    return NextResponse.json({
      success: true,
      services,
      total: services.length,
    })
  } catch (error: any) {
    console.error('Error obteniendo servicios:', error)
    
    if (error.message.includes('VERCEL_API_TOKEN')) {
      return NextResponse.json(
        {
          success: false,
          error: 'VERCEL_API_TOKEN no configurado',
          instructions: [
            '1. Obtén tu token en: https://vercel.com/account/tokens',
            '2. Agrega VERCEL_API_TOKEN a las variables de entorno',
          ],
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    )
  }
}












