import { NextResponse } from 'next/server'
import { getOrchestrator } from '@/lib/agents/orchestrator'
import { getFullConstructionPlan } from '@/lib/agents/construction-plan'

/**
 * Endpoint para ejecutar el plan completo de construcción
 * Actúa como el "capataz" que despliega toda la cuadrilla
 */
export async function POST() {
  try {
    const orchestrator = getOrchestrator()

    // Obtener plan completo de construcción
    const tasks = getFullConstructionPlan()

    console.log(`🏗️ Desplegando cuadrilla de agentes...`)
    console.log(`📋 Total de tareas: ${tasks.length}`)

    // Agregar todas las tareas
    orchestrator.addTasks(tasks)

    // Ejecutar todas las tareas
    const results = await orchestrator.executeAll()

    // Generar reporte
    const report = orchestrator.generateReport()

    // Análisis detallado
    const analysis = {
      phase1: results.filter((r) => r.taskId.startsWith('phase1')),
      phase2: results.filter((r) => r.taskId.startsWith('phase2')),
      phase3: results.filter((r) => r.taskId.startsWith('phase3')),
      phase4: results.filter((r) => r.taskId.startsWith('phase4')),
    }

    return NextResponse.json({
      success: true,
      message: 'Construcción completada',
      report,
      analysis,
      results,
      summary: {
        totalTasks: report.totalTasks,
        completed: report.completed,
        errors: report.errors,
        bmadCompliant: report.bmadCompliant,
        successRate: `${Math.round((report.completed / report.totalTasks) * 100)}%`,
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

/**
 * GET: Obtener estado de construcción
 */
export async function GET() {
  const orchestrator = getOrchestrator()
  const state = orchestrator.getState()

  return NextResponse.json({
    status: 'ready',
    agentsAvailable: Array.from(state.agents.keys()),
    tasksInQueue: state.tasks.length,
    resultsCount: state.results.length,
    currentTask: state.currentTask,
  })
}














