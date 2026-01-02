/**
 * Servicio de Batching de Interrupciones
 * Contenedor de interrupciones durante Focus Sprint para evitar pérdida de foco
 * Basado en UC Berkeley: 20 minutos para recuperar foco tras interrupción de 90 segundos
 */

import { createClient } from '@/lib/supabase/server'

export interface InterruptionBatch {
  id: string
  user_id: string
  focus_sprint_id?: string
  tipo_interrupcion: 'whatsapp' | 'email' | 'notificacion' | 'recordatorio'
  origen?: string
  contenido: string
  prioridad: 'baja' | 'normal' | 'alta' | 'critica'
  estado: 'pendiente' | 'procesado' | 'enviado' | 'archivado'
  batchado: boolean
  recibido_at: Date
  procesado_at?: Date
  enviado_at?: Date
}

/**
 * Agregar interrupción al contenedor (batch)
 */
export async function agregarInterrupcionBatch(
  userId: string,
  tipoInterrupcion: InterruptionBatch['tipo_interrupcion'],
  contenido: string,
  prioridad: InterruptionBatch['prioridad'] = 'normal',
  origen?: string,
  focusSprintId?: string
): Promise<InterruptionBatch> {
  const supabase = await createClient()

  // Verificar si hay un Focus Sprint activo
  let sprintActivoId = focusSprintId
  if (!sprintActivoId) {
    const { data: sprintActivo } = await supabase
      .from('focus_sprints')
      .select('id')
      .eq('user_id', userId)
      .eq('estado', 'iniciado')
      .order('inicio_at', { ascending: false })
      .limit(1)
      .single()

    sprintActivoId = sprintActivo?.id
  }

  // Si hay sprint activo, batchar la interrupción
  const batchado = !!sprintActivoId

  const { data: interrupcion, error } = await supabase
    .from('interruption_batch')
    .insert({
      user_id: userId,
      focus_sprint_id: sprintActivoId || null,
      tipo_interrupcion: tipoInterrupcion,
      origen: origen,
      contenido: contenido,
      prioridad: prioridad,
      estado: batchado ? 'pendiente' : 'procesado',
      batchado: batchado,
      recibido_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Error agregando interrupción: ${error.message}`)
  }

  return interrupcion as InterruptionBatch
}

/**
 * Obtener resumen de interrupciones batchadas para mostrar al finalizar sprint
 */
export async function obtenerResumenInterrupcionesBatchadas(
  userId: string,
  sprintId?: string
): Promise<Array<{
  tipo_interrupcion: string
  cantidad: number
  prioridad: string
  ultima_interrupcion: Date
}>> {
  const supabase = await createClient()

  const { data: resumen, error } = await supabase.rpc('obtener_interrupciones_batchadas', {
    p_user_id: userId,
    p_sprint_id: sprintId || null,
  })

  if (error) {
    console.error('Error obteniendo resumen de interrupciones:', error)
    return []
  }

  return (resumen || []) as Array<{
    tipo_interrupcion: string
    cantidad: number
    prioridad: string
    ultima_interrupcion: Date
  }>
}

/**
 * Procesar interrupciones batchadas al finalizar sprint
 */
export async function procesarInterrupcionesBatchadas(
  userId: string,
  sprintId: string
): Promise<void> {
  const supabase = await createClient()

  // Marcar todas las interrupciones del sprint como procesadas
  const { error } = await supabase
    .from('interruption_batch')
    .update({
      estado: 'procesado',
      procesado_at: new Date().toISOString(),
    })
    .eq('user_id', userId)
    .eq('focus_sprint_id', sprintId)
    .eq('estado', 'pendiente')

  if (error) {
    console.error('Error procesando interrupciones:', error)
    throw new Error(`Error procesando interrupciones: ${error.message}`)
  }
}

/**
 * Obtener todas las interrupciones batchadas (para mostrar resumen)
 */
export async function obtenerInterrupcionesBatchadas(
  userId: string,
  sprintId?: string
): Promise<InterruptionBatch[]> {
  const supabase = await createClient()

  let query = supabase
    .from('interruption_batch')
    .select('*')
    .eq('user_id', userId)
    .eq('estado', 'pendiente')
    .eq('batchado', true)
    .order('recibido_at', { ascending: false })

  if (sprintId) {
    query = query.eq('focus_sprint_id', sprintId)
  }

  const { data: interrupciones, error } = await query

  if (error) {
    console.error('Error obteniendo interrupciones:', error)
    return []
  }

  return (interrupciones || []) as InterruptionBatch[]
}








