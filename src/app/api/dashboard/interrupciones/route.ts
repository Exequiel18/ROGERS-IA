/**
 * API para obtener métricas de interrupciones bloqueadas
 * Muestra cuántas interrupciones fueron batchadas durante Focus Sprints
 * Incluye resumen detallado para reducir ansiedad por desconexión
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { obtenerResumenInterrupcionesBatchadas } from '@/lib/services/interruption-batch'
import { withCache, getMetricsCacheKey } from '@/lib/utils/query-cache'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    // Usar caché para evitar saturación del pool (TTL 15 segundos)
    const cacheKey = getMetricsCacheKey(user.id, 'interrupciones')
    
    const result = await withCache(
      cacheKey,
      async () => {
        // Obtener resumen usando función RPC optimizada
        const resumen = await obtenerResumenInterrupcionesBatchadas(user.id)

        // Calcular total y agrupar por tipo
        let total = 0
        const porTipo: Record<string, number> = {}
        let ultimaInterrupcion: { tipo: string; recibido_at: Date } | null = null

        resumen.forEach((item) => {
          total += item.cantidad
          porTipo[item.tipo_interrupcion] = item.cantidad

          // Encontrar la más reciente
          if (!ultimaInterrupcion || item.ultima_interrupcion > ultimaInterrupcion.recibido_at) {
            ultimaInterrupcion = {
              tipo: item.tipo_interrupcion,
              recibido_at: item.ultima_interrupcion,
            }
          }
        })

        // Obtener detalles para mostrar resumen (últimas 10)
        const { data: detalles } = await supabase
          .from('interruption_batch')
          .select('id, tipo_interrupcion, contenido, prioridad, recibido_at')
          .eq('user_id', user.id)
          .eq('estado', 'pendiente')
          .eq('batchado', true)
          .order('recibido_at', { ascending: false })
          .limit(10)

        return {
          total_bloqueadas: total,
          por_tipo: porTipo,
          ultima_interrupcion: ultimaInterrupcion,
          resumen_detallado: detalles?.map((d) => ({
            id: d.id,
            tipo: d.tipo_interrupcion,
            contenido: d.contenido?.substring(0, 100) || '', // Primeros 100 caracteres
            prioridad: d.prioridad,
            recibido_at: d.recibido_at,
          })) || [],
        }
      },
      15 // TTL de 15 segundos
    )

    return NextResponse.json({
      success: true,
      ...result,
    })
  } catch (error: any) {
    console.error('Error obteniendo interrupciones:', error)
    return NextResponse.json(
      { error: error.message || 'Error obteniendo interrupciones' },
      { status: 500 }
    )
  }
}

