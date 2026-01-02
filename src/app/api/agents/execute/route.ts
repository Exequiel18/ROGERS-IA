import { NextRequest, NextResponse } from 'next/server'
import { getOrchestrator } from '@/lib/agents/orchestrator'
import type { AgentTask } from '@/lib/agents/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const tasks = body.tasks as AgentTask[]

    if (!tasks || !Array.isArray(tasks)) {
      return NextResponse.json(
        { error: 'tasks es requerido y debe ser un array' },
        { status: 400 }
      )
    }

    const orchestrator = getOrchestrator()
    orchestrator.addTasks(tasks)

    const results = await orchestrator.executeAll()
    const report = orchestrator.generateReport()

    return NextResponse.json({
      success: true,
      report,
      results,
    })
  } catch (error: any) {
    console.error('Error ejecutando agentes:', error)
    return NextResponse.json(
      { error: error.message || 'Error ejecutando agentes' },
      { status: 500 }
    )
  }
}














