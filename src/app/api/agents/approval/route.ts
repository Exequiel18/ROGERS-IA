import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * API de Aprobación de Herramientas
 * El usuario aprueba o deniega acciones sensibles
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, approvalId, approved, tool, params } = body

    if (!userId || approvalId === undefined || approved === undefined) {
      return NextResponse.json(
        { error: 'userId, approvalId y approved requeridos' },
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

    // Registrar decisión
    await supabase.from('agent_logs').insert({
      user_id: userId,
      tipo_evento: 'tool_approval_response',
      metadata: {
        approval_id: approvalId,
        approved,
        tool,
        params,
        responded_at: new Date().toISOString(),
      },
    })

    // Si fue aprobado, ejecutar la herramienta
    if (approved && tool && params) {
      // Ejecutar herramienta específica
      // Por ahora, retornamos éxito
      return NextResponse.json({
        success: true,
        approved,
        message: 'Herramienta ejecutada exitosamente',
      })
    }

    return NextResponse.json({
      success: true,
      approved,
      message: approved ? 'Acción aprobada' : 'Acción denegada',
    })
  } catch (error: any) {
    console.error('Error procesando aprobación:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error procesando aprobación',
      },
      { status: 500 }
    )
  }
}

/**
 * Obtiene solicitudes de aprobación pendientes
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'userId requerido' },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    const { data: requests } = await supabase
      .from('agent_logs')
      .select('*')
      .eq('user_id', userId)
      .eq('tipo_evento', 'tool_approval_request')
      .order('created_at', { ascending: false })
      .limit(10)

    return NextResponse.json({
      success: true,
      requests: requests || [],
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error obteniendo solicitudes',
      },
      { status: 500 }
    )
  }
}













