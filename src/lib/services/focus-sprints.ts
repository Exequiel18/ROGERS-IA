/**
 * Servicio de Focus Sprints
 * Tracking de Focus Sprints 50/10 para recuperación de capacidad cerebral
 */

import { createClient } from '@/lib/supabase/server'

export interface FocusSprint {
  id: string
  user_id: string
  sprint_number: number
  duracion_minutos: number
  descanso_minutos: number
  estado: 'iniciado' | 'completado' | 'interrumpido' | 'cancelado'
  tareas_completadas: number
  tareas_planeadas: string[]
  interrupciones: number
  nivel_foco?: number
  notas?: string
  inicio_at: Date
  fin_at?: Date
}

export interface BrainCapacityMetrics {
  sprints_completados: number
  horas_enfoque: number
  productividad_incremento: number
  horas_recuperadas: number
  capacidad_cerebral_recuperada: number
  tiempo_recuperado_horas: number
  dias_consecutivos: number
}

/**
 * Iniciar un nuevo Focus Sprint
 */
export async function iniciarFocusSprint(
  userId: string,
  tareasPlaneadas: string[] = []
): Promise<FocusSprint> {
  const supabase = await createClient()

  // Obtener el siguiente número de sprint
  const { data: ultimoSprint } = await supabase
    .from('focus_sprints')
    .select('sprint_number')
    .eq('user_id', userId)
    .order('sprint_number', { ascending: false })
    .limit(1)
    .single()

  const siguienteSprint = ultimoSprint ? ultimoSprint.sprint_number + 1 : 1

  // Crear sprint
  const { data: sprint, error } = await supabase
    .from('focus_sprints')
    .insert({
      user_id: userId,
      sprint_number: siguienteSprint,
      duracion_minutos: 50,
      descanso_minutos: 10,
      estado: 'iniciado',
      tareas_planeadas: tareasPlaneadas,
      inicio_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Error iniciando sprint: ${error.message}`)
  }

  return sprint as FocusSprint
}

/**
 * Completar un Focus Sprint
 */
export async function completarFocusSprint(
  sprintId: string,
  tareasCompletadas: number,
  nivelFoco?: number,
  notas?: string
): Promise<FocusSprint> {
  const supabase = await createClient()

  const { data: sprint, error } = await supabase
    .from('focus_sprints')
    .update({
      estado: 'completado',
      tareas_completadas: tareasCompletadas,
      nivel_foco: nivelFoco,
      notas: notas,
      fin_at: new Date().toISOString(),
    })
    .eq('id', sprintId)
    .select()
    .single()

  if (error) {
    throw new Error(`Error completando sprint: ${error.message}`)
  }

  // El trigger automáticamente actualiza las métricas de capacidad cerebral
  // y genera el badge "Cerebro de Hierro" si es el 5to sprint

  return sprint as FocusSprint
}

/**
 * Obtener métricas de capacidad cerebral
 */
export async function obtenerMetricasCapacidadCerebral(
  userId: string,
  fecha?: Date
): Promise<BrainCapacityMetrics | null> {
  const supabase = await createClient()
  const fechaQuery = fecha ? fecha.toISOString().split('T')[0] : new Date().toISOString().split('T')[0]

  const { data: metricas, error } = await supabase
    .from('brain_capacity_metrics')
    .select('*')
    .eq('user_id', userId)
    .eq('fecha', fechaQuery)
    .single()

  if (error) {
    // Si no existen métricas, calcularlas usando la función RPC
    if (error.code === 'PGRST116') {
      // La función retorna TABLE, obtener el primer resultado
      const { data: calculadas, error: calcError } = await supabase.rpc(
        'calcular_capacidad_cerebral',
        {
          p_user_id: userId,
          p_fecha: fechaQuery,
        }
      )

      if (calcError) {
        console.error('Error calculando métricas:', calcError)
        return null
      }

      // La función puede retornar un array o un objeto, manejar ambos casos
      const resultado = Array.isArray(calculadas) ? calculadas[0] : calculadas

      if (!resultado) {
        // Si no hay resultados, retornar valores por defecto
        return {
          sprints_completados: 0,
          horas_enfoque: 0,
          productividad_incremento: 0,
          horas_recuperadas: 0,
          capacidad_cerebral_recuperada: 0,
          tiempo_recuperado_horas: 0,
          dias_consecutivos: 0,
        }
      }

      // La función retorna TABLE con: capacidad_recuperada, minutos_enfoque, lits_evitados, sprints_completados
      const minutosEnfoque = resultado.minutos_enfoque || 0
      const capacidadRecuperada = parseFloat(resultado.capacidad_recuperada || 0)
      
      return {
        sprints_completados: resultado.sprints_completados || 0,
        horas_enfoque: minutosEnfoque / 60, // Convertir minutos a horas
        productividad_incremento: capacidadRecuperada, // Es el mismo valor que capacidad_recuperada
        horas_recuperadas: capacidadRecuperada / 26 * 5, // Estimación: 26% = 5 sprints
        capacidad_cerebral_recuperada: capacidadRecuperada,
        tiempo_recuperado_horas: minutosEnfoque / 60, // Usar minutos de enfoque como tiempo recuperado
        dias_consecutivos: 0, // Se calcula desde la tabla brain_capacity_metrics
      }
    }

    console.error('Error obteniendo métricas:', error)
    return null
  }

  return {
    sprints_completados: metricas.sprints_completados || 0,
    horas_enfoque: metricas.horas_enfoque || 0,
    productividad_incremento: metricas.productividad_incremento || 0,
    horas_recuperadas: metricas.horas_recuperadas || 0,
    capacidad_cerebral_recuperada: metricas.capacidad_cerebral_recuperada || 0,
    tiempo_recuperado_horas: metricas.tiempo_recuperado_horas || 0,
    dias_consecutivos: metricas.dias_consecutivos || 0,
  }
}

/**
 * Obtener sprints recientes del usuario
 */
export async function obtenerSprintsRecientes(
  userId: string,
  limite: number = 10
): Promise<FocusSprint[]> {
  const supabase = await createClient()

  const { data: sprints, error } = await supabase
    .from('focus_sprints')
    .select('*')
    .eq('user_id', userId)
    .order('inicio_at', { ascending: false })
    .limit(limite)

  if (error) {
    console.error('Error obteniendo sprints:', error)
    return []
  }

  return (sprints || []) as FocusSprint[]
}

