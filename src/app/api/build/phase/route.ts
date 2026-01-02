import { NextRequest, NextResponse } from 'next/server'
import { getAutoBuilder } from '@/lib/agents/auto-builder'

/**
 * Endpoint para construir una fase específica
 */
export async function POST(request: NextRequest) {
  try {
    const { phaseName } = await request.json()

    if (!phaseName) {
      return NextResponse.json(
        { error: 'phaseName es requerido' },
        { status: 400 }
      )
    }

    const builder = getAutoBuilder()
    const result = await builder.buildPhase(phaseName)

    return NextResponse.json({
      success: true,
      phase: result.phase,
      results: result.results,
      report: result.report,
    })
  } catch (error: any) {
    console.error('Error construyendo fase:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error ejecutando fase',
      },
      { status: 500 }
    )
  }
}














