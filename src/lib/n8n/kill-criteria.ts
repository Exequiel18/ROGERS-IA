/**
 * Validación de Kill Criteria
 * Se ejecuta cada 24 horas para determinar si un lead debe ser descartado
 */

import { createClient } from '@/lib/supabase/server'

export interface KillCriteria {
  sinRespuestaDias: number
  sinInteraccionDias: number
  rechazoExplicito: boolean
  fueraDelMercado: boolean
}

/**
 * Evalúa Kill Criteria para un cliente
 */
export async function evaluateKillCriteria(
  clientId: string
): Promise<{
  shouldKill: boolean
  reason: string
  criteria: KillCriteria
}> {
  const supabase = await createClient()

  // Obtener cliente y conversaciones
  const { data: client } = await supabase
    .from('clients')
    .select('*')
    .eq('id', clientId)
    .single()

  if (!client) {
    return {
      shouldKill: false,
      reason: 'Cliente no encontrado',
      criteria: {
        sinRespuestaDias: 0,
        sinInteraccionDias: 0,
        rechazoExplicito: false,
        fueraDelMercado: false,
      },
    }
  }

  // Obtener última conversación
  const { data: conversaciones } = await supabase
    .from('conversaciones')
    .select('*')
    .eq('client_id', clientId)
    .order('ultimo_mensaje_at', { ascending: false })
    .limit(1)

  const ultimaConversacion = conversaciones?.[0]
  const ahora = new Date()
  const ultimaInteraccion = ultimaConversacion?.ultimo_mensaje_at
    ? new Date(ultimaConversacion.ultimo_mensaje_at)
    : new Date(client.created_at)

  const diasSinInteraccion = Math.floor(
    (ahora.getTime() - ultimaInteraccion.getTime()) / (1000 * 60 * 60 * 24)
  )

  const criteria: KillCriteria = {
    sinRespuestaDias: diasSinInteraccion,
    sinInteraccionDias: diasSinInteraccion,
    rechazoExplicito: client.estado === 'bloqueado',
    fueraDelMercado: client.score_calificacion < 20,
  }

  // Lógica de Kill Criteria
  const shouldKill =
    criteria.rechazoExplicito ||
    criteria.fueraDelMercado ||
    (criteria.sinInteraccionDias > 90 && client.score_calificacion < 50)

  let reason = ''
  if (criteria.rechazoExplicito) {
    reason = 'Rechazo explícito del cliente'
  } else if (criteria.fueraDelMercado) {
    reason = 'Fuera del mercado objetivo (score < 20)'
  } else if (criteria.sinInteraccionDias > 90) {
    reason = `Sin interacción por ${criteria.sinInteraccionDias} días`
  }

  return {
    shouldKill,
    reason,
    criteria,
  }
}














