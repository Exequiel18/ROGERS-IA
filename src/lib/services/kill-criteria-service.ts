/**
 * Servicio Completo de Kill Criteria
 * Ejecuta validación cada 24 horas vía n8n cron
 * Notifica al dueño si campaña no genera ROI y sugiere pivote
 */

import { evaluateKillCriteria } from '@/lib/n8n/kill-criteria'
import { createClient } from '@/lib/supabase/server'
import { getWhatsAppOperator } from '@/lib/agents/actions/whatsapp-operator'
import type { KillCriteria } from '@/lib/n8n/kill-criteria'

export interface KillCriteriaValidationResult {
  userId: string
  clientsEvaluated: number
  clientsKilled: number
  clientsAtRisk: number
  roiAnalysis: {
    totalCampaigns: number
    campaignsWithoutROI: number
    suggestedPivots: Array<{
      campaignId: string
      reason: string
      suggestion: string
    }>
  }
  notificationsSent: number
}

export interface CampaignROIAnalysis {
  campaignId: string
  campaignName: string
  totalSpent: number
  totalRevenue: number
  roi: number
  leadsGenerated: number
  conversions: number
  conversionRate: number
  shouldPivot: boolean
  pivotSuggestion: string
}

/**
 * Servicio de Kill Criteria
 * Valida leads y campañas cada 24 horas
 */
export class KillCriteriaService {
  /**
   * Ejecuta validación completa de Kill Criteria para todos los clientes
   */
  async executeFullValidation(userId: string): Promise<KillCriteriaValidationResult> {
    const supabase = await createClient()

    // 1. Obtener todos los clientes activos
    const { data: clients } = await supabase
      .from('clients')
      .select('id, nombre, score_calificacion, estado, created_at')
      .eq('user_id', userId)
      .eq('estado', 'activo')

    if (!clients || clients.length === 0) {
      return {
        userId,
        clientsEvaluated: 0,
        clientsKilled: 0,
        clientsAtRisk: 0,
        roiAnalysis: {
          totalCampaigns: 0,
          campaignsWithoutROI: 0,
          suggestedPivots: [],
        },
        notificationsSent: 0,
      }
    }

    let clientsKilled = 0
    let clientsAtRisk = 0
    const killedClientIds: string[] = []

    // 2. Evaluar Kill Criteria para cada cliente
    for (const client of clients) {
      const evaluation = await evaluateKillCriteria(client.id)

      if (evaluation.shouldKill) {
        // Marcar cliente como inactivo
        await supabase
          .from('clients')
          .update({ estado: 'inactivo' })
          .eq('id', client.id)

        clientsKilled++
        killedClientIds.push(client.id)

        // Registrar en logs
        await supabase.from('agent_logs').insert({
          user_id: userId,
          client_id: client.id,
          tipo_evento: 'kill_criteria',
          metadata: {
            reason: evaluation.reason,
            criteria: evaluation.criteria,
            killed_at: new Date().toISOString(),
          },
        })
      } else if (evaluation.criteria.sinInteraccionDias > 60) {
        // Cliente en riesgo (60+ días sin interacción)
        clientsAtRisk++
      }
    }

    // 3. Analizar ROI de campañas
    const roiAnalysis = await this.analyzeCampaignROI(userId)

    // 4. Enviar notificaciones si hay problemas
    const notificationsSent = await this.sendNotifications(
      userId,
      clientsKilled,
      clientsAtRisk,
      roiAnalysis
    )

    return {
      userId,
      clientsEvaluated: clients.length,
      clientsKilled,
      clientsAtRisk,
      roiAnalysis,
      notificationsSent,
    }
  }

  /**
   * Analiza ROI de campañas y sugiere pivotes
   */
  private async analyzeCampaignROI(
    userId: string
  ): Promise<{
    totalCampaigns: number
    campaignsWithoutROI: number
    suggestedPivots: Array<{
      campaignId: string
      reason: string
      suggestion: string
    }>
  }> {
    const supabase = await createClient()

    // Obtener conversaciones activas (como proxy de campañas)
    const { data: conversaciones } = await supabase
      .from('conversaciones')
      .select('id, client_id, created_at, lead_calificado, score_lead')
      .eq('user_id', userId)
      .eq('estado', 'activa')
      .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()) // Últimos 30 días

    if (!conversaciones || conversaciones.length === 0) {
      return {
        totalCampaigns: 0,
        campaignsWithoutROI: 0,
        suggestedPivots: [],
      }
    }

    // Obtener Unidades de Valor generadas
    const { data: valorTracking } = await supabase
      .from('valor_tracking')
      .select('*')
      .eq('user_id', userId)
      .eq('estado', 'completado')
      .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())

    const totalRevenue = valorTracking?.reduce((sum, v) => sum + Number(v.monto), 0) || 0
    const totalConversions = valorTracking?.length || 0
    const totalLeads = conversaciones.length
    const conversionRate = totalLeads > 0 ? (totalConversions / totalLeads) * 100 : 0

    // Calcular ROI (simplificado - asumimos costo de $0 por ahora)
    const roi = totalRevenue > 0 ? (totalRevenue / 1) * 100 : 0 // ROI = (Revenue / Cost) * 100

    const campaignsWithoutROI = conversionRate < 5 ? conversaciones.length : 0

    // Generar sugerencias de pivote
    const suggestedPivots: Array<{
      campaignId: string
      reason: string
      suggestion: string
    }> = []

    if (conversionRate < 5) {
      suggestedPivots.push({
        campaignId: 'all-campaigns',
        reason: `Tasa de conversión muy baja (${conversionRate.toFixed(1)}%)`,
        suggestion:
          'Considera ajustar el mensaje de venta o mejorar el scoring de leads antes de contactar.',
      })
    }

    if (totalRevenue === 0 && totalLeads > 10) {
      suggestedPivots.push({
        campaignId: 'all-campaigns',
        reason: 'Muchos leads pero sin conversiones',
        suggestion:
          'Revisa el proceso de cierre. Considera implementar "Decoy Offer" para calificar mejor.',
      })
    }

    return {
      totalCampaigns: conversaciones.length,
      campaignsWithoutROI,
      suggestedPivots,
    }
  }

  /**
   * Envía notificaciones al dueño si hay problemas
   */
  private async sendNotifications(
    userId: string,
    clientsKilled: number,
    clientsAtRisk: number,
    roiAnalysis: {
      totalCampaigns: number
      campaignsWithoutROI: number
      suggestedPivots: Array<{
        campaignId: string
        reason: string
        suggestion: string
      }>
    }
  ): Promise<number> {
    const supabase = await createClient()
    const operator = getWhatsAppOperator()

    // Obtener WhatsApp del dueño
    const { data: owner } = await supabase
      .from('users')
      .select('whatsapp, nombre')
      .eq('id', userId)
      .single()

    if (!owner?.whatsapp) {
      return 0
    }

    let notificationsSent = 0

    // Notificación 1: Clientes descartados
    if (clientsKilled > 0) {
      const message = `📊 REPORTE KILL CRITERIA (24h)

Se descartaron ${clientsKilled} cliente(s) que no generaron tracción.

Esto libera recursos para enfocarte en leads de mayor valor.

ROGERS IA - Operador Proactivo`

      await operator.sendWhatsAppMessage(owner.whatsapp, message)
      notificationsSent++
    }

    // Notificación 2: Clientes en riesgo
    if (clientsAtRisk > 0) {
      const message = `⚠️ CLIENTES EN RIESGO

${clientsAtRisk} cliente(s) sin interacción por más de 60 días.

Considera reactivarlos con una campaña de nurturing o descartarlos.

ROGERS IA - Operador Proactivo`

      await operator.sendWhatsAppMessage(owner.whatsapp, message)
      notificationsSent++
    }

    // Notificación 3: ROI bajo
    if (roiAnalysis.campaignsWithoutROI > 0 && roiAnalysis.suggestedPivots.length > 0) {
      const pivot = roiAnalysis.suggestedPivots[0]
      const message = `🔄 SUGERENCIA DE PIVOTE

Campaña sin ROI detectada.

Razón: ${pivot.reason}

Sugerencia: ${pivot.suggestion}

ROGERS IA - Operador Proactivo`

      await operator.sendWhatsAppMessage(owner.whatsapp, message)
      notificationsSent++
    }

    return notificationsSent
  }
}

/**
 * Instancia singleton del servicio
 */
let killCriteriaServiceInstance: KillCriteriaService | null = null

export function getKillCriteriaService(): KillCriteriaService {
  if (!killCriteriaServiceInstance) {
    killCriteriaServiceInstance = new KillCriteriaService()
  }
  return killCriteriaServiceInstance
}













