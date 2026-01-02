import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { completarFocusSprint } from '@/lib/services/focus-sprints'
import { procesarInterrupcionesBatchadas } from '@/lib/services/interruption-batch'

/**
 * API para completar un Focus Sprint
 * Procesa interrupciones batchadas automáticamente
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const body = await request.json()
    const { sprintId, tareasCompletadas, nivelFoco, notas } = body

    if (!sprintId) {
      return NextResponse.json({ error: 'sprintId requerido' }, { status: 400 })
    }

    // Completar sprint
    const sprint = await completarFocusSprint(
      sprintId,
      tareasCompletadas || 0,
      nivelFoco,
      notas
    )

    // Procesar interrupciones batchadas
    try {
      await procesarInterrupcionesBatchadas(user.id, sprintId)
    } catch (error) {
      console.error('Error procesando interrupciones batchadas:', error)
      // No bloquear si falla el procesamiento de interrupciones
    }

    // Obtener resumen de interrupciones procesadas
    const { obtenerResumenInterrupcionesBatchadas } = await import('@/lib/services/interruption-batch')
    const resumenInterrupciones = await obtenerResumenInterrupcionesBatchadas(user.id, sprintId)

    return NextResponse.json({
      success: true,
      sprint,
      interrupciones_procesadas: resumenInterrupciones,
      badge_generado: sprint.sprint_number === 5, // Badge "Cerebro de Hierro" en 5to sprint
    })
  } catch (error: any) {
    console.error('Error completando sprint:', error)
    return NextResponse.json(
      { error: error.message || 'Error completando sprint' },
      { status: 500 }
    )
  }
}








