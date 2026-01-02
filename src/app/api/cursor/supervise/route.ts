/**
 * API para supervisión de código desde Cursor
 * Recibe código y lo valida con agentes supervisores en n8n
 */

import { NextRequest, NextResponse } from 'next/server'
import { getCodeSupervisor } from '@/lib/agents/code-supervisor'

export interface CodeSupervisionRequest {
  code: string
  filePath?: string
  userId?: string
  context?: {
    action?: 'save' | 'deploy' | 'commit'
    branch?: string
    commitMessage?: string
  }
}

export interface CodeSupervisionResponse {
  approved: boolean
  verdict: 'approved' | 'rejected' | 'warning'
  agents: {
    architecture: {
      approved: boolean
      issues: string[]
      score: number
    }
    fiscal: {
      approved: boolean
      issues: string[]
      score: number
    }
    ux: {
      approved: boolean
      issues: string[]
      score: number
    }
  }
  criticalIssues: string[]
  warnings: string[]
  suggestions: string[]
  metadata: {
    validatedAt: string
    rulesChecked: string[]
  }
}

/**
 * Supervisa código desde Cursor
 */
export async function POST(request: NextRequest) {
  try {
    const body: CodeSupervisionRequest = await request.json()

    if (!body.code) {
      return NextResponse.json(
        { error: 'Código requerido en el campo "code"' },
        { status: 400 }
      )
    }

    const supervisor = getCodeSupervisor()
    const result = await supervisor.superviseCode(body)

    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json(
      {
        error: error.message || 'Error supervisando código',
        approved: false,
        verdict: 'rejected',
      },
      { status: 500 }
    )
  }
}

/**
 * Obtiene estado del supervisor
 */
export async function GET() {
  try {
    const supervisor = getCodeSupervisor()
    const status = await supervisor.getStatus()

    return NextResponse.json(status)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Error obteniendo estado' },
      { status: 500 }
    )
  }
}





