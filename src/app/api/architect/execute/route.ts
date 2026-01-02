/**
 * API del Lead Architect
 * POST /api/architect/execute
 * Ejecuta directivas sin preguntar cómo (autonomía total)
 */

import { NextRequest, NextResponse } from 'next/server'
import { getLeadArchitect } from '@/lib/agents/lead-architect'

/**
 * Ejecuta directiva del arquitecto
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { task, priority = 'medium' } = body

    const architect = getLeadArchitect()

    // Verificar bloqueos de credenciales primero
    const blocks = await architect.checkCredentialBlocks()

    if (blocks.length > 0) {
      return NextResponse.json({
        success: false,
        blocked: true,
        blockedBy: blocks,
        message: `Esperando input humano para credenciales: ${blocks.join(', ')}`,
      })
    }

    // Ejecutar directiva
    const result = await architect.executeDirective({
      task,
      priority,
      requiresHuman: blocks.length > 0,
      blockedBy: blocks.length > 0 ? blocks.join(', ') : undefined,
    })

    return NextResponse.json({
      success: result.success,
      completed: result.completed,
      blockedBy: result.blockedBy,
      nextSteps: result.nextSteps,
    })
  } catch (error: any) {
    console.error('Error ejecutando directiva:', error)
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
 * GET para verificar estado del arquitecto
 */
export async function GET() {
  const architect = getLeadArchitect()
  const blocks = await architect.checkCredentialBlocks()

  return NextResponse.json({
    status: 'active',
    role: 'Lead Architect - Coordinador de Horda de Albañiles',
    blocked: blocks.length > 0,
    blockedBy: blocks,
    message: blocks.length > 0
      ? `Esperando credenciales: ${blocks.join(', ')}`
      : 'Sistema operativo - Autonomía total activa',
  })
}












