import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * Endpoint para buscar un ID en todas las tablas relevantes del sistema
 * Útil para rastrear Request IDs, Tracking IDs, etc.
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: 'ID requerido. Usa: /api/system/lookup?id=<uuid>',
        },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    const results: Record<string, any> = {}

    // 1. Buscar en valor_tracking (Unidades de Valor)
    try {
      const { data: valorData, error: valorError } = await supabase
        .from('valor_tracking')
        .select('*')
        .eq('id', id)
        .single()

      if (!valorError && valorData) {
        results.valor_tracking = valorData
      }
    } catch (error) {
      // Ignorar si no existe
    }

    // 2. Buscar en agent_logs (Logs de Agentes)
    try {
      const { data: logsData, error: logsError } = await supabase
        .from('agent_logs')
        .select('*')
        .eq('id', id)
        .single()

      if (!logsError && logsData) {
        results.agent_logs = logsData
      }
    } catch (error) {
      // Ignorar si no existe
    }

    // 3. Buscar en conversaciones
    try {
      const { data: convData, error: convError } = await supabase
        .from('conversaciones')
        .select('*')
        .eq('id', id)
        .single()

      if (!convError && convData) {
        results.conversaciones = convData
      }
    } catch (error) {
      // Ignorar si no existe
    }

    // 4. Buscar en clients
    try {
      const { data: clientData, error: clientError } = await supabase
        .from('clients')
        .select('*')
        .eq('id', id)
        .single()

      if (!clientError && clientData) {
        results.clients = clientData
      }
    } catch (error) {
      // Ignorar si no existe
    }

    // 5. Buscar en users
    try {
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .single()

      if (!userError && userData) {
        results.users = userData
      }
    } catch (error) {
      // Ignorar si no existe
    }

    // 6. Buscar en valor_tracking por mercado_pago_payment_id
    try {
      const { data: mpData, error: mpError } = await supabase
        .from('valor_tracking')
        .select('*')
        .eq('mercado_pago_payment_id', id)
        .single()

      if (!mpError && mpData) {
        results.valor_tracking_mp_payment = mpData
      }
    } catch (error) {
      // Ignorar si no existe
    }

    // 7. Buscar en valor_tracking por mercado_pago_preference_id
    try {
      const { data: prefData, error: prefError } = await supabase
        .from('valor_tracking')
        .select('*')
        .eq('mercado_pago_preference_id', id)
        .single()

      if (!prefError && prefData) {
        results.valor_tracking_mp_preference = prefData
      }
    } catch (error) {
      // Ignorar si no existe
    }

    // 8. Buscar en agent_logs por conversacion_id
    try {
      const { data: convLogsData, error: convLogsError } = await supabase
        .from('agent_logs')
        .select('*')
        .eq('conversacion_id', id)
        .limit(10)

      if (!convLogsError && convLogsData && convLogsData.length > 0) {
        results.agent_logs_by_conversacion = convLogsData
      }
    } catch (error) {
      // Ignorar si no existe
    }

    const found = Object.keys(results).length > 0

    return NextResponse.json({
      success: found,
      id,
      found,
      results,
      summary: {
        tablesFound: Object.keys(results),
        totalMatches: Object.keys(results).length,
      },
    })
  } catch (error: any) {
    console.error('Error en lookup:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error buscando ID',
      },
      { status: 500 }
    )
  }
}














