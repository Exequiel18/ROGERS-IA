import { NextResponse } from 'next/server'
import { getAutoBuilder } from '@/lib/agents/auto-builder'

/**
 * Endpoint para construir ROGERS IA de principio a fin
 * Los agentes trabajan de forma autónoma
 */
export async function POST() {
  try {
    const builder = getAutoBuilder()

    console.log('🚀 Iniciando construcción autónoma de ROGERS IA...')

    const buildResult = await builder.buildComplete()

    return NextResponse.json({
      success: true,
      message: 'Construcción completada',
      buildResult,
      summary: {
        totalPhases: buildResult.phases.length,
        totalTasks: buildResult.report.totalTasks,
        completed: buildResult.report.completed,
        errors: buildResult.report.errors,
        bmadCompliant: buildResult.report.bmadCompliant,
        successRate: `${Math.round((buildResult.report.completed / buildResult.report.totalTasks) * 100)}%`,
      },
    })
  } catch (error: any) {
    console.error('Error en construcción:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error ejecutando construcción',
      },
      { status: 500 }
    )
  }
}














