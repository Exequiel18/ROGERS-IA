/**
 * Sistema de Segmentación de Leads
 * Etiqueta usuarios según comportamiento para disparos masivos personalizados
 */

import { createClient } from '@/lib/supabase/server'
import { calculateDeterministicScore } from './scoring'

export type LeadSegment =
  | 'Interesado'
  | 'Pago Fallido'
  | 'Calificado'
  | 'En Nurturing'
  | 'Listo para Cierre'
  | 'Descartado'

export interface LeadBehavior {
  clientId: string
  userId: string
  lastInteraction?: Date
  paymentAttempts?: number
  paymentFailures?: number
  score?: number
  messagesCount?: number
  daysSinceFirstContact?: number
}

/**
 * Sistema de Segmentación de Leads
 */
export class LeadSegmentation {
  /**
   * Segmenta un lead basado en comportamiento
   */
  async segmentLead(clientId: string, userId: string): Promise<{
    segment: LeadSegment
    score: number
    reason: string
  }> {
    const supabase = await createClient()

    // Obtener comportamiento del lead
    const behavior = await this.getLeadBehavior(clientId, userId)

    // Calcular score
    const score = await calculateDeterministicScore(clientId)

    // Segmentar según comportamiento y score
    let segment: LeadSegment = 'Interesado'
    let reason = 'Lead nuevo sin interacción'

    // Pago Fallido
    if (behavior.paymentFailures && behavior.paymentFailures > 0) {
      segment = 'Pago Fallido'
      reason = `${behavior.paymentFailures} intento(s) de pago fallido(s)`
    }
    // Listo para Cierre
    else if (score >= 70 && behavior.messagesCount && behavior.messagesCount >= 3) {
      segment = 'Listo para Cierre'
      reason = `Score alto (${score}) y múltiples interacciones`
    }
    // Calificado
    else if (score >= 50 && score < 70) {
      segment = 'Calificado'
      reason = `Score medio-alto (${score})`
    }
    // En Nurturing
    else if (score >= 30 && score < 50 && behavior.messagesCount && behavior.messagesCount > 0) {
      segment = 'En Nurturing'
      reason = `Score bajo pero con interacción (${score})`
    }
    // Descartado
    else if (score < 30 || (behavior.daysSinceFirstContact && behavior.daysSinceFirstContact > 90)) {
      segment = 'Descartado'
      reason = score < 30 ? `Score muy bajo (${score})` : 'Sin interacción por más de 90 días'
    }
    // Interesado (default)
    else if (behavior.messagesCount && behavior.messagesCount > 0) {
      segment = 'Interesado'
      reason = 'Tiene interacciones pero score bajo'
    }

    // Actualizar segmento en base de datos
    await supabase
      .from('clients')
      .update({
        segmento: segment,
        score_calificacion: score,
        metadata: {
          ...((await supabase.from('clients').select('metadata').eq('id', clientId).single()).data?.metadata || {}),
          segmentation_reason: reason,
          segmented_at: new Date().toISOString(),
        },
      })
      .eq('id', clientId)

    return {
      segment,
      score,
      reason,
    }
  }

  /**
   * Obtiene comportamiento del lead
   */
  private async getLeadBehavior(
    clientId: string,
    userId: string
  ): Promise<LeadBehavior> {
    const supabase = await createClient()

    // Obtener cliente
    const { data: client } = await supabase
      .from('clients')
      .select('created_at')
      .eq('id', clientId)
      .single()

    // Obtener interacciones
    const { data: messages } = await supabase
      .from('agent_logs')
      .select('created_at, tipo_evento, metadata')
      .eq('client_id', clientId)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    // Obtener intentos de pago
    const { data: payments } = await supabase
      .from('valor_tracking')
      .select('estado, created_at')
      .eq('client_id', clientId)

    const paymentFailures = payments?.filter((p) => p.estado === 'cancelado' || p.estado === 'rechazado').length || 0
    const paymentAttempts = payments?.length || 0

    const lastInteraction = messages && messages.length > 0 ? new Date(messages[0].created_at) : undefined
    const daysSinceFirstContact = client?.created_at
      ? Math.floor((Date.now() - new Date(client.created_at).getTime()) / (1000 * 60 * 60 * 24))
      : undefined

    return {
      clientId,
      userId,
      lastInteraction,
      paymentAttempts,
      paymentFailures,
      messagesCount: messages?.length || 0,
      daysSinceFirstContact,
    }
  }

  /**
   * Obtiene leads por segmento para disparos masivos
   */
  async getLeadsBySegment(
    userId: string,
    segment: LeadSegment
  ): Promise<Array<{ id: string; nombre?: string; email?: string; telefono?: string; score: number }>> {
    const supabase = await createClient()

    const { data } = await supabase
      .from('clients')
      .select('id, nombre, email, telefono, score_calificacion')
      .eq('user_id', userId)
      .eq('segmento', segment)
      .order('score_calificacion', { ascending: false })

    return (
      data?.map((c) => ({
        id: c.id,
        nombre: c.nombre,
        email: c.email,
        telefono: c.telefono,
        score: c.score_calificacion || 0,
      })) || []
    )
  }

  /**
   * Ejecuta segmentación masiva
   */
  async segmentAllLeads(userId: string): Promise<{
    total: number
    segmented: number
    bySegment: Record<LeadSegment, number>
  }> {
    const supabase = await createClient()

    // Obtener todos los leads del usuario
    const { data: leads } = await supabase
      .from('clients')
      .select('id')
      .eq('user_id', userId)

    if (!leads) {
      return {
        total: 0,
        segmented: 0,
        bySegment: {
          Interesado: 0,
          'Pago Fallido': 0,
          Calificado: 0,
          'En Nurturing': 0,
          'Listo para Cierre': 0,
          Descartado: 0,
        },
      }
    }

    const bySegment: Record<LeadSegment, number> = {
      Interesado: 0,
      'Pago Fallido': 0,
      Calificado: 0,
      'En Nurturing': 0,
      'Listo para Cierre': 0,
      Descartado: 0,
    }

    let segmented = 0

    for (const lead of leads) {
      try {
        const result = await this.segmentLead(lead.id, userId)
        bySegment[result.segment]++
        segmented++
      } catch (error) {
        console.error(`Error segmentando lead ${lead.id}:`, error)
      }
    }

    return {
      total: leads.length,
      segmented,
      bySegment,
    }
  }
}

/**
 * Instancia singleton
 */
let leadSegmentationInstance: LeadSegmentation | null = null

export function getLeadSegmentation(): LeadSegmentation {
  if (!leadSegmentationInstance) {
    leadSegmentationInstance = new LeadSegmentation()
  }
  return leadSegmentationInstance
}












