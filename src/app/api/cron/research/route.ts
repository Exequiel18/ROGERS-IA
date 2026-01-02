/**
 * API de Cron Job para Investigaciones Proactivas
 * Vercel Cron ejecuta este endpoint periódicamente
 * POST /api/cron/research
 */

import { NextRequest, NextResponse } from 'next/server'
import { getResearchAgent } from '@/lib/agents/research-agent'

/**
 * Verifica que la solicitud viene de Vercel Cron
 */
function verifyCronRequest(request: NextRequest): boolean {
  const authHeader = request.headers.get('authorization')
  return authHeader === `Bearer ${process.env.CRON_SECRET}`
}

/**
 * Ejecuta investigaciones proactivas
 * Llamado por Vercel Cron cada hora
 */
export async function POST(request: NextRequest) {
  try {
    // Verificar que viene de Vercel Cron
    if (!verifyCronRequest(request)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const researchAgent = getResearchAgent()

    // Ejecutar todas las investigaciones
    const results = await researchAgent.executeAllResearch()

    // Resumen de resultados
    const summary = {
      totalTasks: results.length,
      totalOpportunities: results.reduce((sum, r) => sum + r.opportunities.length, 0),
      findings: results.flatMap((r) => r.findings),
      recommendations: results.flatMap((r) => r.recommendations),
      executedAt: new Date().toISOString(),
    }

    return NextResponse.json({
      success: true,
      summary,
      results: results.map((r) => ({
        type: r.type,
        opportunities: r.opportunities.length,
        findings: r.findings.length,
      })),
    })
  } catch (error: any) {
    console.error('Error ejecutando investigaciones:', error)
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
 * GET para verificar que el endpoint está activo
 */
export async function GET() {
  return NextResponse.json({
    status: 'active',
    message: 'Research cron job endpoint is active',
    schedule: 'Every hour',
  })
}












