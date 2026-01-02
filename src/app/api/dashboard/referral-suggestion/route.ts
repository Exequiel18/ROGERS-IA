/**
 * API para obtener sugerencia de referral
 * Modelo Hook: sugiere compartir código cuando el usuario gana 3 badges "Cerebro de Hierro"
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { shouldSuggestReferral } from '@/lib/services/referral-engine'
import { withCache, getMetricsCacheKey } from '@/lib/utils/query-cache'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    // Usar caché para evitar queries frecuentes (TTL 60 segundos)
    const cacheKey = getMetricsCacheKey(user.id, 'referral-suggestion')
    
    const suggestion = await withCache(
      cacheKey,
      async () => {
        return await shouldSuggestReferral(user.id)
      },
      60 // TTL de 60 segundos (menos frecuente que otras métricas)
    )

    return NextResponse.json({
      success: true,
      suggestion,
    })
  } catch (error: any) {
    console.error('Error obteniendo sugerencia de referral:', error)
    return NextResponse.json(
      { error: error.message || 'Error obteniendo sugerencia' },
      { status: 500 }
    )
  }
}








