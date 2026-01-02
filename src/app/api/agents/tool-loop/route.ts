import { NextRequest, NextResponse } from 'next/server'
import { getToolLoopAgent } from '@/lib/agents/engine'
import { createClient } from '@/lib/supabase/server'

/**
 * API del ToolLoopAgent
 * Ejecuta el agente autónomo con hasta 20 pasos automáticos
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, prompt, conversationHistory } = body

    if (!userId || !prompt) {
      return NextResponse.json(
        { error: 'userId y prompt requeridos' },
        { status: 400 }
      )
    }

    // Verificar autenticación
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user || user.id !== userId) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    // Ejecutar ToolLoopAgent
    const agent = getToolLoopAgent()
    const result = await agent.execute(userId, prompt, conversationHistory)

    // Si necesita aprobación, guardar en base de datos
    if (result.needsApproval && result.approvalRequest) {
      await supabase.from('agent_logs').insert({
        user_id: userId,
        tipo_evento: 'tool_approval_request',
        metadata: {
          tool: result.approvalRequest.tool,
          params: result.approvalRequest.params,
          message: result.approvalRequest.message,
          requested_at: new Date().toISOString(),
        },
      })
    }

    return NextResponse.json({
      success: true,
      result: result.result,
      steps: result.steps,
      toolsUsed: result.toolsUsed,
      needsApproval: result.needsApproval,
      approvalRequest: result.approvalRequest,
    })
  } catch (error: any) {
    console.error('Error ejecutando ToolLoopAgent:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error ejecutando ToolLoopAgent',
      },
      { status: 500 }
    )
  }
}













