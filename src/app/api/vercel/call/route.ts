/**
 * API para llamar a endpoints de otros proyectos en Vercel
 * POST /api/vercel/call
 * 
 * Body: {
 *   projectUrl: string
 *   endpoint: string
 *   method?: string
 *   body?: any
 *   headers?: Record<string, string>
 * }
 */

import { NextRequest, NextResponse } from 'next/server'
import { getVercelAPIClient } from '@/lib/integrations/vercel/api-client'

/**
 * Llama a una API de otro proyecto
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { projectUrl, endpoint, method = 'GET', body: requestBody, headers = {} } = body

    if (!projectUrl || !endpoint) {
      return NextResponse.json(
        {
          success: false,
          error: 'projectUrl y endpoint son requeridos',
        },
        { status: 400 }
      )
    }

    const client = getVercelAPIClient()

    const result = await client.callExternalAPI(projectUrl, endpoint, {
      method,
      body: requestBody,
      headers,
    })

    return NextResponse.json({
      success: true,
      data: result,
      called: `${projectUrl}${endpoint}`,
    })
  } catch (error: any) {
    console.error('Error llamando API externa:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    )
  }
}












