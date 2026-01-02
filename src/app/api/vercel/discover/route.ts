/**
 * API para descubrir y listar APIs de otros proyectos en Vercel
 * GET /api/vercel/discover
 */

import { NextRequest, NextResponse } from 'next/server'
import { getVercelAPIClient } from '@/lib/integrations/vercel/api-client'

/**
 * Descubre APIs de otros proyectos en Vercel
 */
export async function GET(request: NextRequest) {
  try {
    const client = getVercelAPIClient()

    // Descubrir APIs disponibles
    const discoveredAPIs = await client.discoverAPIs()

    // Obtener lista de proyectos
    const projects = await client.getProjects()

    return NextResponse.json({
      success: true,
      projects: projects.map((p) => ({
        id: p.id,
        name: p.name,
        url: p.targets?.production?.url,
        alias: p.targets?.production?.alias?.[0],
      })),
      discoveredAPIs,
      totalProjects: projects.length,
      totalAPIs: discoveredAPIs.reduce((sum, api) => sum + api.endpoints.length, 0),
    })
  } catch (error: any) {
    console.error('Error descubriendo APIs:', error)
    
    // Si no hay token, devolver instrucciones
    if (error.message.includes('VERCEL_API_TOKEN')) {
      return NextResponse.json(
        {
          success: false,
          error: 'VERCEL_API_TOKEN no configurado',
          instructions: [
            '1. Obtén tu token en: https://vercel.com/account/tokens',
            '2. Agrega VERCEL_API_TOKEN a las variables de entorno',
            '3. Vuelve a intentar',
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












