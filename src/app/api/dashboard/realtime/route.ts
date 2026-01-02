/**
 * API de Dashboard en Tiempo Real
 * GET /api/dashboard/realtime
 * Retorna métricas de ROI y ventas en tiempo real
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getROITracker } from '@/lib/services/roi-tracker'
import { getHandoffManager } from '@/lib/services/handoff-manager'

/**
 * Obtiene métricas en tiempo real
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Verificar autenticación
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const roiTracker = getROITracker()

    // Obtener métricas
    const [roiMetrics, realTimeMetrics, recentSales, handoffRequests] = await Promise.all([
      roiTracker.getCurrentROI(user.id),
      roiTracker.getRealTimeMetrics(user.id),
      roiTracker.getAIClosedSales(user.id, 10),
      supabase
        .from('handoff_requests')
        .select('id, reason, priority, status, created_at')
        .eq('user_id', user.id)
        .eq('status', 'pending')
        .order('priority', { ascending: false })
        .limit(5),
    ])

    return NextResponse.json({
      success: true,
      metrics: {
        roi: {
          revenue: roiMetrics.revenue,
          costs: roiMetrics.costs,
          roi: roiMetrics.roi,
          ventasCerradas: roiMetrics.ventasCerradas,
          leadsGenerados: roiMetrics.leadsGenerados,
          conversionRate: roiMetrics.conversionRate,
          period: roiMetrics.period,
        },
        realTime: realTimeMetrics,
        recentSales: recentSales.map((sale) => ({
          id: sale.id,
          amount: sale.amount,
          clientId: sale.clientId,
          createdAt: sale.createdAt.toISOString(),
          status: sale.status,
        })),
        pendingHandoffs: handoffRequests.data?.length || 0,
        handoffs: handoffRequests.data || [],
      },
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error('Error obteniendo métricas:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    )
  }
}












