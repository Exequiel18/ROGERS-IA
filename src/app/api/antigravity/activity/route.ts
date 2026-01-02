import { NextRequest, NextResponse } from 'next/server'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server'
import { getSupabaseClient } from '@/lib/supabase/script-client'

/**
 * API de Actividad en Tiempo Real de Antigravity
 * 
 * Devuelve la actividad reciente de Antigravity y sus agentes
 * para seguimiento en vivo desde Cursor
 */
export async function GET(request: NextRequest) {
  try {
    // Verificar si Supabase está configurado
    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        success: true,
        activity: [],
        agents: [],
        limited: true,
        message: 'Modo limitado: Supabase no configurado',
      })
    }

    // Intentar crear cliente con cookies, si falla usar cliente directo
    let supabase
    try {
      supabase = await createClient()
    } catch {
      supabase = await getSupabaseClient()
    }

    if (!supabase) {
      return NextResponse.json({
        success: true,
        activity: [],
        agents: [],
        limited: true,
        message: 'Cliente Supabase no disponible',
      })
    }

    const searchParams = request.nextUrl.searchParams
    const limit = parseInt(searchParams.get('limit') || '50')
    const agentId = searchParams.get('agent') // Filtrar por agente específico
    const since = searchParams.get('since') // Timestamp desde cuando obtener actividad

    // Obtener actividad reciente de agent_logs
    let logsQuery = supabase
      .from('agent_logs')
      .select('*')
      .eq('tipo_evento', 'comunicacion')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (since) {
      logsQuery = logsQuery.gte('created_at', since)
    }

    const { data: logs, error: logsError } = await logsQuery

    if (logsError) {
      console.warn('Error obteniendo logs:', logsError)
    }

    // Obtener mensajes recientes de knowledge_base
    let messagesQuery = supabase
      .from('knowledge_base')
      .select('*')
      .eq('tipo', 'comunicacion')
      .eq('activo', true)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (agentId) {
      messagesQuery = messagesQuery.eq('categoria', `antigravity_${agentId}`)
    }

    const { data: messages, error: messagesError } = await messagesQuery

    if (messagesError) {
      console.warn('Error obteniendo mensajes:', messagesError)
    }

    // Combinar y formatear actividad
    const activity: Array<{
      id: string
      type: 'message' | 'log' | 'validation' | 'sync'
      agent: string
      action: string
      content: string
      timestamp: string
      metadata?: Record<string, unknown>
    }> = []

    // Procesar logs
    if (logs) {
      for (const log of logs) {
        const metadata = log.metadata as Record<string, unknown> | null
        const from = metadata?.from as string || 'antigravity'
        
        // Filtrar por agente si se especifica
        if (agentId && from !== agentId && from !== 'antigravity') {
          continue
        }

        activity.push({
          id: log.id,
          type: 'log',
          agent: from,
          action: metadata?.type as string || 'comunicacion',
          content: metadata?.content as string || 'Sin contenido',
          timestamp: log.created_at,
          metadata: metadata || {},
        })
      }
    }

    // Procesar mensajes
    if (messages) {
      for (const msg of messages) {
        const metadata = msg.metadata as Record<string, unknown> | null
        const from = metadata?.from as string || 'antigravity'
        
        // Filtrar por agente si se especifica
        if (agentId && from !== agentId && from !== 'antigravity') {
          continue
        }

        activity.push({
          id: msg.id,
          type: 'message',
          agent: from,
          action: metadata?.type as string || 'suggestion',
          content: msg.contenido || 'Sin contenido',
          timestamp: metadata?.timestamp as string || msg.created_at,
          metadata: metadata || {},
        })
      }
    }

    // Ordenar por timestamp (más reciente primero)
    activity.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )

    // Limitar resultados
    const limitedActivity = activity.slice(0, limit)

    // Obtener estadísticas de agentes
    const agentStats = {
      wizard_fiscal: {
        messages: activity.filter(a => a.agent === 'wizard_fiscal').length,
        lastActivity: activity.find(a => a.agent === 'wizard_fiscal')?.timestamp || null,
      },
      vigilante_ux: {
        messages: activity.filter(a => a.agent === 'vigilante_ux').length,
        lastActivity: activity.find(a => a.agent === 'vigilante_ux')?.timestamp || null,
      },
      guardian_arquitectura: {
        messages: activity.filter(a => a.agent === 'guardian_arquitectura').length,
        lastActivity: activity.find(a => a.agent === 'guardian_arquitectura')?.timestamp || null,
      },
      antigravity: {
        messages: activity.filter(a => a.agent === 'antigravity').length,
        lastActivity: activity.find(a => a.agent === 'antigravity')?.timestamp || null,
      },
    }

    return NextResponse.json({
      success: true,
      activity: limitedActivity,
      stats: {
        total: limitedActivity.length,
        byAgent: agentStats,
        lastUpdate: new Date().toISOString(),
      },
      agents: [
        {
          id: 'wizard_fiscal',
          name: 'Wizard Fiscal',
          status: agentStats.wizard_fiscal.lastActivity ? 'active' : 'idle',
          lastActivity: agentStats.wizard_fiscal.lastActivity,
        },
        {
          id: 'vigilante_ux',
          name: 'Vigilante UX',
          status: agentStats.vigilante_ux.lastActivity ? 'active' : 'idle',
          lastActivity: agentStats.vigilante_ux.lastActivity,
        },
        {
          id: 'guardian_arquitectura',
          name: 'Guardián Arquitectura',
          status: agentStats.guardian_arquitectura.lastActivity ? 'active' : 'idle',
          lastActivity: agentStats.guardian_arquitectura.lastActivity,
        },
        {
          id: 'antigravity',
          name: 'Antigravity (Director)',
          status: agentStats.antigravity.lastActivity ? 'active' : 'idle',
          lastActivity: agentStats.antigravity.lastActivity,
        },
      ],
    })
  } catch (error: any) {
    console.error('Error obteniendo actividad de Antigravity:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error obteniendo actividad',
        activity: [],
        agents: [],
      },
      { status: 500 }
    )
  }
}


