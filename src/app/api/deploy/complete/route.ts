import { NextResponse } from 'next/server'
import { getDeploymentExecutor } from '@/lib/agents/deployment-executor'

/**
 * Endpoint para ejecutar despliegue completo
 * Prioriza tareas sin APIs, deja integraciones para el final
 */
export async function POST() {
  try {
    const executor = getDeploymentExecutor()

    console.log('🚀 Iniciando despliegue completo de ROGERS IA...')

    const deploymentResult = await executor.executeFullDeployment()

    return NextResponse.json({
      success: true,
      message: 'Despliegue completado',
      deploymentResult,
      summary: {
        totalPhases: deploymentResult.summary.totalPhases,
        completed: deploymentResult.summary.completed,
        errors: deploymentResult.summary.errors,
        bmadCompliant: deploymentResult.summary.bmadCompliant,
        apisPending: deploymentResult.summary.apisPending,
        successRate: `${Math.round((deploymentResult.summary.completed / (deploymentResult.summary.completed + deploymentResult.summary.errors)) * 100)}%`,
      },
    })
  } catch (error: any) {
    console.error('Error en despliegue:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error ejecutando despliegue',
      },
      { status: 500 }
    )
  }
}














