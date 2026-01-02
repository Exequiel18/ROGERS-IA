import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { obtenerMetricasCapacidadCerebral } from '@/lib/services/focus-sprints'
import { withCache, getMetricsCacheKey } from '@/lib/utils/query-cache'

/**
 * API para obtener métricas de capacidad cerebral
 * Conectado con datos reales de Supabase
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    // Usar caché para evitar saturación del pool (TTL 20 segundos)
    const cacheKey = getMetricsCacheKey(user.id, 'brain-capacity')
    
    const metricas = await withCache(
      cacheKey,
      async () => {
        return await obtenerMetricasCapacidadCerebral(user.id)
      },
      20 // TTL de 20 segundos
    )

    if (!metricas) {
      return NextResponse.json({
        success: true,
        metrics: {
          sprints_completados: 0,
          horas_enfoque: 0,
          productividad_incremento: 0,
          horas_recuperadas: 0,
          capacidad_cerebral_recuperada: 0,
          tiempo_recuperado_horas: 0,
          dias_consecutivos: 0,
          metas_semana_completadas: 0,
        },
      })
    }

    return NextResponse.json({
      success: true,
      metrics: {
        sprints_completados: metricas.sprints_completados,
        horas_enfoque: metricas.horas_enfoque,
        productividad_incremento: metricas.productividad_incremento,
        horas_recuperadas: metricas.horas_recuperadas,
        capacidad_cerebral_recuperada: metricas.capacidad_cerebral_recuperada,
        tiempo_recuperado_horas: metricas.tiempo_recuperado_horas,
        dias_consecutivos: metricas.dias_consecutivos,
        metas_semana_completadas: 0, // TODO: Conectar con sistema de metas
      },
    })
  } catch (error: any) {
    console.error('Error obteniendo métricas de capacidad cerebral:', error)
    return NextResponse.json(
      { error: error.message || 'Error obteniendo métricas' },
      { status: 500 }
    )
  }
}

