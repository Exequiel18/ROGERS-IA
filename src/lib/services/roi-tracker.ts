/**
 * Tracker de ROI en Tiempo Real
 * Monitorea ROI y ventas cerradas por IA
 */

import { createClient } from '@/lib/supabase/server'

export interface ROIMetrics {
  revenue: number
  costs: number
  roi: number
  ventasCerradas: number
  leadsGenerados: number
  conversionRate: number
  period: {
    start: Date
    end: Date
  }
}

export interface RealTimeMetric {
  type: 'roi' | 'ventas' | 'conversiones' | 'leads'
  value: number
  timestamp: Date
  metadata?: Record<string, unknown>
}

/**
 * Tracker de ROI
 */
export class ROITracker {
  /**
   * Obtiene métricas de ROI en tiempo real
   */
  async getRealTimeMetrics(userId: string): Promise<RealTimeMetric[]> {
    const supabase = await createClient()

    // Obtener últimas métricas (última hora)
    const { data } = await supabase
      .from('real_time_metrics')
      .select('*')
      .eq('user_id', userId)
      .gte('timestamp', new Date(Date.now() - 60 * 60 * 1000).toISOString())
      .order('timestamp', { ascending: false })
      .limit(100)

    return (
      data?.map((m) => ({
        type: m.metric_type as RealTimeMetric['type'],
        value: parseFloat(m.value.toString()),
        timestamp: new Date(m.timestamp),
        metadata: m.metadata || {},
      })) || []
    )
  }

  /**
   * Obtiene ROI del período actual
   */
  async getCurrentROI(userId: string): Promise<ROIMetrics> {
    const supabase = await createClient()

    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    // Obtener o crear registro de ROI del mes actual
    let { data: roiData } = await supabase
      .from('roi_tracking')
      .select('*')
      .eq('user_id', userId)
      .eq('period_start', startOfMonth.toISOString().split('T')[0])
      .single()

    if (!roiData) {
      // Crear registro inicial
      const { data: newRoi } = await supabase
        .from('roi_tracking')
        .insert({
          user_id: userId,
          period_start: startOfMonth.toISOString().split('T')[0],
          period_end: new Date(now.getFullYear(), now.getMonth() + 1, 0)
            .toISOString()
            .split('T')[0],
        })
        .select()
        .single()

      roiData = newRoi
    }

    return {
      revenue: parseFloat(roiData.revenue.toString()),
      costs: parseFloat(roiData.costs.toString()),
      roi: parseFloat(roiData.roi_percentage.toString()),
      ventasCerradas: roiData.ventas_cerradas,
      leadsGenerados: roiData.leads_generados,
      conversionRate: parseFloat(roiData.conversion_rate.toString()),
      period: {
        start: new Date(roiData.period_start),
        end: new Date(roiData.period_end),
      },
    }
  }

  /**
   * Registra una venta cerrada
   */
  async recordSale(
    userId: string,
    amount: number,
    clientId?: string,
    paymentId?: string
  ): Promise<void> {
    const supabase = await createClient()

    // Registrar venta
    await supabase.from('ai_closed_sales').insert({
      user_id: userId,
      client_id: clientId,
      payment_id: paymentId,
      amount,
      status: 'approved',
      closed_by_ai: true,
    })

    // Actualizar ROI tracking
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    await supabase.rpc('update_roi_on_sale', {
      p_user_id: userId,
      p_period_start: startOfMonth.toISOString().split('T')[0],
      p_revenue: amount,
      p_ventas: 1,
    })
  }

  /**
   * Registra un lead generado
   */
  async recordLead(userId: string, clientId: string): Promise<void> {
    const supabase = await createClient()

    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    await supabase.rpc('update_roi_on_lead', {
      p_user_id: userId,
      p_period_start: startOfMonth.toISOString().split('T')[0],
      p_leads: 1,
    })
  }

  /**
   * Obtiene ventas cerradas por IA
   */
  async getAIClosedSales(
    userId: string,
    limit: number = 10
  ): Promise<
    Array<{
      id: string
      amount: number
      clientId?: string
      createdAt: Date
      status: string
    }>
  > {
    const supabase = await createClient()

    const { data } = await supabase
      .from('ai_closed_sales')
      .select('*')
      .eq('user_id', userId)
      .eq('closed_by_ai', true)
      .order('created_at', { ascending: false })
      .limit(limit)

    return (
      data?.map((sale) => ({
        id: sale.id,
        amount: parseFloat(sale.amount.toString()),
        clientId: sale.client_id,
        createdAt: new Date(sale.created_at),
        status: sale.status,
      })) || []
    )
  }
}

/**
 * Instancia singleton
 */
let roiTrackerInstance: ROITracker | null = null

export function getROITracker(): ROITracker {
  if (!roiTrackerInstance) {
    roiTrackerInstance = new ROITracker()
  }
  return roiTrackerInstance
}












