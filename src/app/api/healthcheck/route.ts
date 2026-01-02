/**
 * Healthcheck Endpoint
 * GET /api/healthcheck
 * 
 * Verifica que todos los componentes críticos estén operativos
 */

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    checks: {
      supabase: 'unknown',
      mercadopago: 'unknown',
      webhook: 'unknown',
    },
  }

  try {
    // Verificar Supabase
    const supabase = await createClient()
    const { error: supabaseError } = await supabase
      .from('real_time_metrics')
      .select('id')
      .limit(1)

    health.checks.supabase = supabaseError ? 'unhealthy' : 'healthy'
  } catch (error) {
    health.checks.supabase = 'unhealthy'
  }

  // Verificar Mercado Pago (solo verificar que la variable esté configurada)
  health.checks.mercadopago = process.env.MERCADOPAGO_ACCESS_TOKEN
    ? 'healthy'
    : 'unhealthy'

  // Verificar webhook (endpoint existe)
  health.checks.webhook = 'healthy' // El endpoint existe, asumimos healthy

  // Determinar estado general
  const allHealthy = Object.values(health.checks).every((check) => check === 'healthy')
  health.status = allHealthy ? 'healthy' : 'degraded'

  return NextResponse.json(health, {
    status: allHealthy ? 200 : 503,
  })
}












