/**
 * Dashboard de Monitoreo en Tiempo Real
 * Muestra ROI y ventas cerradas por IA
 */

'use client'

import { useEffect, useState } from 'react'
import { getROITracker } from '@/lib/services/roi-tracker'

interface RealtimeMetrics {
  roi: {
    revenue: number
    costs: number
    roi: number
    ventasCerradas: number
    leadsGenerados: number
    conversionRate: number
  }
  recentSales: Array<{
    id: string
    amount: number
    createdAt: string
    status: string
  }>
  pendingHandoffs: number
}

export function RealtimeDashboard() {
  const [metrics, setMetrics] = useState<RealtimeMetrics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await fetch('/api/dashboard/realtime')
        const data = await response.json()

        if (data.success) {
          setMetrics(data.metrics)
        }
      } catch (error) {
        console.error('Error obteniendo métricas:', error)
      } finally {
        setLoading(false)
      }
    }

    // Cargar inicialmente
    fetchMetrics()

    // Actualizar cada 30 segundos
    const interval = setInterval(fetchMetrics, 30000)

    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!metrics) {
    return <div className="p-8 text-gray-500">No hay métricas disponibles</div>
  }

  return (
    <div className="space-y-6">
      {/* ROI Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">ROI</h3>
          <p className="text-3xl font-bold text-green-600">
            {metrics.roi.roi.toFixed(2)}%
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Revenue: ${metrics.roi.revenue.toLocaleString('es-AR')}
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Ventas Cerradas</h3>
          <p className="text-3xl font-bold text-blue-600">
            {metrics.roi.ventasCerradas}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Leads: {metrics.roi.leadsGenerados}
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Tasa de Conversión</h3>
          <p className="text-3xl font-bold text-purple-600">
            {metrics.roi.conversionRate.toFixed(2)}%
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {metrics.roi.ventasCerradas} / {metrics.roi.leadsGenerados}
          </p>
        </div>
      </div>

      {/* Handoffs Pendientes */}
      {metrics.pendingHandoffs > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-yellow-800">
                Hand-offs Pendientes
              </h3>
              <p className="text-sm text-yellow-600">
                {metrics.pendingHandoffs} solicitudes requieren atención humana
              </p>
            </div>
            <span className="bg-yellow-200 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
              {metrics.pendingHandoffs}
            </span>
          </div>
        </div>
      )}

      {/* Ventas Recientes */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold">Ventas Cerradas por IA</h2>
        </div>
        <div className="divide-y">
          {metrics.recentSales.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              No hay ventas recientes
            </div>
          ) : (
            metrics.recentSales.map((sale) => (
              <div key={sale.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium">Venta #{sale.id.slice(0, 8)}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(sale.createdAt).toLocaleString('es-AR')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-600">
                    ${sale.amount.toLocaleString('es-AR')}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">{sale.status}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}












