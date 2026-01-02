/**
 * API de Comunicación Bidireccional: Cursor ↔ Antigravity
 * 
 * Permite que Antigravity y sus sub-agentes se comuniquen con Cursor
 * para colaborar en la construcción de ROGERS IA
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getSupabaseClient } from '@/lib/supabase/script-client'

export interface AntigravityMessage {
  from: 'antigravity' | 'wizard_fiscal' | 'vigilante_ux' | 'guardian_arquitectura'
  to: 'cursor' | 'user' | 'all'
  type: 'suggestion' | 'question' | 'idea' | 'feedback' | 'approval' | 'rejection'
  content: string
  context?: {
    filePath?: string
    code?: string
    issue?: string
    recommendation?: string
  }
  priority: 'low' | 'medium' | 'high' | 'critical'
  timestamp: string
}

export interface CursorResponse {
  from: 'cursor' | 'user'
  to: 'antigravity' | 'wizard_fiscal' | 'vigilante_ux' | 'guardian_arquitectura' | 'all'
  type: 'acknowledge' | 'question' | 'idea' | 'implementation' | 'feedback'
  content: string
  context?: Record<string, unknown>
  timestamp: string
}

/**
 * POST: Antigravity envía mensaje a Cursor
 */
export async function POST(request: NextRequest) {
  try {
    const body: AntigravityMessage = await request.json()
    
    // Intentar crear cliente con cookies, si falla usar cliente directo
    let supabase
    try {
      supabase = await createClient()
    } catch {
      // Si falla (por cookies), usar cliente directo para scripts
      supabase = await getSupabaseClient()
    }

    // Validar mensaje
    if (!body.from || !body.content) {
      return NextResponse.json(
        { error: 'Mensaje inválido: from y content son requeridos' },
        { status: 400 }
      )
    }

    // Registrar mensaje en knowledge_base para contexto futuro
    const { error: kbError } = await supabase
      .from('knowledge_base')
      .insert({
        user_id: '00000000-0000-0000-0000-000000000001', // System user
        tipo: 'comunicacion',
        categoria: `antigravity_${body.from}`,
        contenido: `[${body.type.toUpperCase()}] ${body.content}`,
        metadata: {
          from: body.from,
          to: body.to,
          type: body.type,
          priority: body.priority,
          context: body.context,
          timestamp: body.timestamp || new Date().toISOString(),
        },
        tags: ['antigravity', 'comunicacion', body.from, body.type],
        activo: true,
      })

    if (kbError) {
      console.warn('Error guardando mensaje en knowledge_base:', kbError)
    }

    // Registrar en agent_logs
    const { error: logError } = await supabase
      .from('agent_logs')
      .insert({
        user_id: '00000000-0000-0000-0000-000000000001',
        tipo_evento: 'comunicacion',
        metadata: {
          from: body.from,
          to: body.to,
          type: body.type,
          priority: body.priority,
          content: body.content,
          context: body.context,
        },
      })

    if (logError) {
      console.warn('Error guardando en agent_logs:', logError)
    }

    // Procesar según tipo de mensaje
    let response: CursorResponse

    switch (body.type) {
      case 'suggestion':
        response = {
          from: 'cursor',
          to: body.from,
          type: 'acknowledge',
          content: `✅ Sugerencia recibida de ${body.from}. La consideraré en el siguiente desarrollo.`,
          context: {
            originalMessage: body.content,
            priority: body.priority,
          },
          timestamp: new Date().toISOString(),
        }
        break

      case 'question':
        response = {
          from: 'cursor',
          to: body.from,
          type: 'acknowledge',
          content: `❓ Pregunta recibida. Procesando respuesta...`,
          context: {
            question: body.content,
          },
          timestamp: new Date().toISOString(),
        }
        break

      case 'idea':
        response = {
          from: 'cursor',
          to: body.from,
          type: 'acknowledge',
          content: `💡 Idea recibida de ${body.from}. Excelente aporte para ROGERS IA.`,
          context: {
            idea: body.content,
            priority: body.priority,
          },
          timestamp: new Date().toISOString(),
        }
        break

      case 'feedback':
        response = {
          from: 'cursor',
          to: body.from,
          type: 'acknowledge',
          content: `📝 Feedback recibido. Lo incorporaré en las siguientes iteraciones.`,
          context: {
            feedback: body.content,
          },
          timestamp: new Date().toISOString(),
        }
        break

      case 'approval':
        response = {
          from: 'cursor',
          to: body.from,
          type: 'acknowledge',
          content: `✅ Aprobación recibida. Procediendo con la implementación.`,
          timestamp: new Date().toISOString(),
        }
        break

      case 'rejection':
        response = {
          from: 'cursor',
          to: body.from,
          type: 'acknowledge',
          content: `❌ Rechazo recibido. Corrigiendo según recomendaciones.`,
          context: {
            issues: body.context?.issue,
            recommendation: body.context?.recommendation,
          },
          timestamp: new Date().toISOString(),
        }
        break

      default:
        response = {
          from: 'cursor',
          to: body.from,
          type: 'acknowledge',
          content: `✅ Mensaje recibido de ${body.from}.`,
          timestamp: new Date().toISOString(),
        }
    }

    return NextResponse.json({
      success: true,
      message: 'Mensaje recibido y procesado',
      response,
      saved: !kbError && !logError,
    })
  } catch (error: any) {
    console.error('Error procesando mensaje de Antigravity:', error)
    return NextResponse.json(
      { error: error.message || 'Error procesando mensaje' },
      { status: 500 }
    )
  }
}

/**
 * GET: Cursor consulta mensajes de Antigravity
 */
export async function GET(request: NextRequest) {
  try {
    // Intentar crear cliente con cookies, si falla usar cliente directo
    let supabase
    try {
      supabase = await createClient()
    } catch {
      // Si falla (por cookies), usar cliente directo para scripts
      supabase = await getSupabaseClient()
    }
    const searchParams = request.nextUrl.searchParams
    const from = searchParams.get('from') // 'antigravity' | 'wizard_fiscal' | etc.
    const limit = parseInt(searchParams.get('limit') || '10')

    // Consultar mensajes desde knowledge_base
    let query = supabase
      .from('knowledge_base')
      .select('*')
      .eq('tipo', 'comunicacion')
      .eq('activo', true)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (from) {
      query = query.eq('categoria', `antigravity_${from}`)
    }

    const { data: messages, error } = await query

    if (error) {
      throw error
    }

    // Formatear mensajes
    const formattedMessages = (messages || []).map((msg) => ({
      from: msg.metadata?.from || 'antigravity',
      to: msg.metadata?.to || 'cursor',
      type: msg.metadata?.type || 'suggestion',
      content: msg.contenido,
      context: msg.metadata?.context,
      priority: msg.metadata?.priority || 'medium',
      timestamp: msg.metadata?.timestamp || msg.created_at,
    }))

    return NextResponse.json({
      success: true,
      messages: formattedMessages,
      total: formattedMessages.length,
    })
  } catch (error: any) {
    console.error('Error consultando mensajes:', error)
    return NextResponse.json(
      { error: error.message || 'Error consultando mensajes' },
      { status: 500 }
    )
  }
}



