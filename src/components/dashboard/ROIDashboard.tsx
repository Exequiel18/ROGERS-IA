/**
 * Dashboard de ROI en Tiempo Real
 * Calcula valor neto generado vs. costos de APIs
 * Justifica ROI rápido necesario en mercado argentino
 */

'use client'

import { useEffect, useState } from 'react'

interface ROIMetrics {
  revenue: number
  costs: number
  roi: number
  ventasCerradas: number
  leadsGenerados: number
  conversionRate: number
  netValue: number
  apiCosts: {
    openai: number
    whatsapp: number
    mercadopago: number
    supabase: number
    vercel: number
    total: number
  }
}

export function ROIDashboard() {
  const [metrics, setMetrics] = useState<ROIMetrics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchROI = async () => {
      try {
        const response = await fetch('/api/dashboard/realtime')
        const data = await response.json()

        if (data.success && data.metrics) {
          // Calcular comisión de Mercado Pago (3.5% en Argentina)
          const comisionMercadoPago = data.metrics.roi.revenue * 0.035

          // Calcular costos de APIs (estimados)
          const apiCosts = {
            openai: data.metrics.roi.ventasCerradas * 0.01, // $0.01 por venta
            whatsapp: data.metrics.roi.leadsGenerados * 0.005, // $0.005 por lead
            mercadopago: comisionMercadoPago, // 3.5% comisión sobre revenue
            supabase: 25, // Plan base mensual
            vercel: 20, // Plan base mensual
            total: 0,
          }
          apiCosts.total = apiCosts.openai + apiCosts.whatsapp + apiCosts.mercadopago + apiCosts.supabase + apiCosts.vercel

          // Calcular ROI local: revenue después de comisiones de Mercado Pago
          const revenueNeto = data.metrics.roi.revenue - comisionMercadoPago
          
          // Calcular valor neto (después de todas las comisiones y costos)
          const netValue = revenueNeto - (apiCosts.openai + apiCosts.whatsapp + apiCosts.supabase + apiCosts.vercel)
          
          // Calcular ROI local (basado en revenue neto)
          const roiLocal = apiCosts.total > 0 ? ((netValue / apiCosts.total) * 100) : 0

          setMetrics({
            revenue: data.metrics.roi.revenue,
            costs: apiCosts.total,
            roi: roiLocal, // ROI local después de comisiones
            ventasCerradas: data.metrics.roi.ventasCerradas,
            leadsGenerados: data.metrics.roi.leadsGenerados,
            conversionRate: data.metrics.roi.conversionRate,
            netValue, // Valor neto real (después de todas las comisiones)
            apiCosts,
          })
        }
      } catch (error) {
        console.error('Error obteniendo ROI:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchROI()
    const interval = setInterval(fetchROI, 30000) // Actualizar cada 30 segundos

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
      {/* ROI Principal */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 p-6 rounded-lg border-2 border-green-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">ROI en Tiempo Real</h2>
            <p className="text-sm text-gray-600 mt-1">
              Valor neto generado vs. costos de APIs
            </p>
          </div>
          <div className="text-right">
            <p className="text-4xl font-bold text-green-600">
              {metrics.roi.toFixed(1)}%
            </p>
            <p className="text-sm text-gray-600">
              ROI Local (después de comisiones MP)
            </p>
          </div>
        </div>
      </div>

      {/* Valor Neto vs. Costos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Valor Neto Generado</h3>
          <p className={`text-3xl font-bold mt-2 ${metrics.netValue >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            ${metrics.netValue.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Revenue bruto: ${metrics.revenue.toLocaleString('es-AR')}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Después de comisiones Mercado Pago (3.5%) y costos de APIs
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Costos de APIs</h3>
          <p className="text-3xl font-bold text-red-600 mt-2">
            ${metrics.apiCosts.total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
          </p>
          <div className="text-xs text-gray-500 mt-2 space-y-1">
            <p>OpenAI: ${metrics.apiCosts.openai.toFixed(2)}</p>
            <p>WhatsApp: ${metrics.apiCosts.whatsapp.toFixed(2)}</p>
            <p>Mercado Pago: ${metrics.apiCosts.mercadopago.toFixed(2)}</p>
            <p>Supabase: ${metrics.apiCosts.supabase.toFixed(2)}</p>
            <p>Vercel: ${metrics.apiCosts.vercel.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Métricas de Negocio */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Ventas Cerradas</h3>
          <p className="text-3xl font-bold text-blue-600 mt-2">
            {metrics.ventasCerradas}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Por IA automáticamente
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Leads Generados</h3>
          <p className="text-3xl font-bold text-purple-600 mt-2">
            {metrics.leadsGenerados}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Desde Instagram + WhatsApp
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Tasa de Conversión</h3>
          <p className="text-3xl font-bold text-indigo-600 mt-2">
            {metrics.conversionRate.toFixed(1)}%
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {metrics.ventasCerradas} / {metrics.leadsGenerados}
          </p>
        </div>
      </div>

      {/* Justificación ROI Rápido (Argentina) */}
      {metrics.roi >= 4.2 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <span className="text-2xl mr-2">✅</span>
            <div>
              <h3 className="font-medium text-green-800">
                ROI Objetivo Alcanzado (4.2x)
              </h3>
              <p className="text-sm text-green-600">
                El sistema está generando un retorno de {metrics.roi.toFixed(1)}x, 
                superando el objetivo de 4.2x necesario para justificar el presupuesto 
                en el mercado argentino.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}





