/**
 * API para probar conexión con Vercel
 * GET /api/vercel/test
 */

import { NextRequest, NextResponse } from 'next/server'
import { getVercelAPIClient } from '@/lib/integrations/vercel/api-client'

/**
 * Prueba la conexión con Vercel API
 */
export async function GET(request: NextRequest) {
  try {
    const client = getVercelAPIClient()

    // Obtener proyectos para probar conexión
    const projects = await client.getProjects()

    return NextResponse.json({
      success: true,
      message: 'Conexión con Vercel API exitosa',
      projects: projects.map((p) => ({
        id: p.id,
        name: p.name,
        url: p.targets?.production?.url,
        alias: p.targets?.production?.alias?.[0],
        updatedAt: new Date(p.updatedAt).toISOString(),
      })),
      totalProjects: projects.length,
      teamId: process.env.VERCEL_TEAM_ID || 'No configurado',
      hasToken: !!process.env.VERCEL_API_TOKEN,
    })
  } catch (error: any) {
    console.error('Error probando conexión con Vercel:', error)
    
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        instructions: [
          '1. Verifica que VERCEL_API_TOKEN esté configurado',
          '2. Verifica que VERCEL_TEAM_ID esté configurado (opcional)',
          '3. Verifica que el token tenga permisos suficientes',
        ],
      },
      { status: 500 }
    )
  }
}












