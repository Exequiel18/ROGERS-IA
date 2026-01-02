/**
 * Detector de Handoff Humano
 * Detecta frustración o oportunidades de alto valor
 */

import { createClient } from '@/lib/supabase/server'
import { createWhatsAppClient } from './business-client'

export interface HandoffTrigger {
  tipo: 'frustracion' | 'oportunidad_alto_valor' | 'escalacion_manual'
  confianza: number
  razon: string
  metadata?: Record<string, unknown>
}

/**
 * Detecta si se requiere handoff humano
 * MEJORADO: Detecta scoring > 70% y pasa conversación en 1 segundo
 */
export async function detectHandoffRequired(
  userId: string,
  clientId: string,
  mensajeUsuario: string,
  respuestaAgente: string
): Promise<HandoffTrigger | null> {
  const supabase = await createClient()

  // 1. Verificar scoring del cliente (PRIORITARIO)
  const { data: client } = await supabase
    .from('clients')
    .select('score_calificacion')
    .eq('id', clientId)
    .single()

  // Si scoring > 70%, handoff inmediato (1 segundo)
  if (client?.score_calificacion && client.score_calificacion > 70) {
    return {
      tipo: 'oportunidad_alto_valor',
      confianza: 0.95,
      razon: `Oportunidad de alto valor detectada (Scoring: ${client.score_calificacion}%)`,
      metadata: {
        mensaje_usuario: mensajeUsuario,
        respuesta_agente: respuestaAgente,
        score: client.score_calificacion,
        handoff_priority: 'immediate',
      },
    }
  }

  const lowerMensaje = mensajeUsuario.toLowerCase()
  const lowerRespuesta = respuestaAgente.toLowerCase()

  // 2. Palabras clave de frustración
  const frustracionKeywords = [
    'frustrado',
    'molesto',
    'enojado',
    'no funciona',
    'problema',
    'queja',
    'reclamo',
    'cancelar',
    'devolver',
  ]

  // Detectar frustración
  const tieneFrustracion = frustracionKeywords.some(keyword =>
    lowerMensaje.includes(keyword) || lowerRespuesta.includes(keyword)
  )

  if (tieneFrustracion) {
    return {
      tipo: 'frustracion',
      confianza: 0.85,
      razon: 'Frustración detectada en la conversación',
      metadata: {
        mensaje_usuario: mensajeUsuario,
        respuesta_agente: respuestaAgente,
      },
    }
  }

  // 3. Detectar oportunidades de alto valor (palabras clave)
  const altoValorKeywords = ['comprar', 'contratar', 'inversión', 'presupuesto grande', 'quiero contratar']
  const tieneAltoValor = altoValorKeywords.some(keyword =>
    lowerMensaje.includes(keyword)
  )

  if (tieneAltoValor) {
    return {
      tipo: 'oportunidad_alto_valor',
      confianza: 0.75,
      razon: 'Oportunidad de alto valor detectada',
      metadata: {
        mensaje_usuario: mensajeUsuario,
      },
    }
  }

  return null
}

/**
 * Ejecuta handoff humano: pausa IA y alerta al dueño
 * MEJORADO: Handoff optimizado <1 segundo para scoring > 70%
 * Usa ProactiveHandoffService para máxima velocidad
 */
export async function executeHandoff(
  userId: string,
  clientId: string,
  trigger: HandoffTrigger
): Promise<void> {
  // Si scoring > 70%, usar servicio optimizado
  const score = trigger.metadata?.score as number | undefined
  if (score && score > 70) {
    const { getProactiveHandoffService } = await import('@/lib/services/proactive-handoff')
    const handoffService = getProactiveHandoffService()
    
    const supabase = await createClient()
    const { data: conversation } = await supabase
      .from('conversaciones')
      .select('*')
      .eq('user_id', userId)
      .eq('client_id', clientId)
      .eq('estado', 'activa')
      .order('ultimo_mensaje_at', { ascending: false })
      .limit(1)
      .single()
    
    if (conversation) {
      const { data: logs } = await supabase
        .from('agent_logs')
        .select('mensaje_usuario, respuesta_agente')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false })
        .limit(5)
      
      const messageHistory = logs?.map((log) => ({
        role: 'user' as const,
        content: log.mensaje_usuario || '',
      })) || []
      
      await handoffService.detectAndExecuteHandoff({
        userId,
        clientId,
        clientScore: score,
        conversationContext: {
          lastMessage: trigger.razon || '',
          messageHistory,
        },
        detectedAt: new Date(),
      })
      
      return // Handoff optimizado ejecutado
    }
  }
  
  // Handoff normal (fallback)
  const supabase = await createClient()

  // Obtener teléfono del dueño
  const { data: owner } = await supabase
    .from('users')
    .select('whatsapp, nombre')
    .eq('id', userId)
    .single()

  if (!owner?.whatsapp) {
    console.warn('Dueño sin WhatsApp configurado, no se puede enviar alerta')
    return
  }

  // Obtener datos del cliente
  const { data: client } = await supabase
    .from('clients')
    .select('nombre, telefono, whatsapp, score_calificacion')
    .eq('id', clientId)
    .single()

  // Enviar alerta al dueño (OPTIMIZADO para 1 segundo)
  const whatsappClient = createWhatsAppClient()

  // Mensaje optimizado según prioridad
  const isImmediate = trigger.metadata?.handoff_priority === 'immediate'
  const score = trigger.metadata?.score as number | undefined

  let alertMessage: string
  if (isImmediate && score && score > 70) {
    // Handoff inmediato - mensaje corto y directo
    alertMessage = `🚨 OPORTUNIDAD ALTA (${score}%)\n\n` +
      `Cliente: ${client?.nombre || 'N/A'}\n` +
      `WhatsApp: ${client?.whatsapp || client?.telefono || 'N/A'}\n\n` +
      `Contacta AHORA. La IA está pausada.`
  } else {
    // Handoff normal
    alertMessage = `🚨 HANDOFF REQUERIDO\n\n` +
      `Tipo: ${trigger.tipo}\n` +
      `Cliente: ${client?.nombre || 'N/A'}\n` +
      `Razón: ${trigger.razon}\n` +
      `Confianza: ${(trigger.confianza * 100).toFixed(0)}%\n\n` +
      `La IA ha sido pausada. Por favor, contacta al cliente directamente.`
  }

  // Enviar alerta (prioridad alta si es inmediato)
  await whatsappClient.sendCriticalAlert(owner.whatsapp, alertMessage, {
    client_id: clientId,
    client_phone: client?.whatsapp || client?.telefono,
    trigger,
    priority: isImmediate ? 'high' : 'normal',
  })

  // Registrar en agent_logs (async para no bloquear)
  supabase.from('agent_logs').insert({
    user_id: userId,
    client_id: clientId,
    tipo_evento: 'handoff_humano',
    mensaje_usuario: trigger.metadata?.mensaje_usuario as string,
    respuesta_agente: trigger.metadata?.respuesta_agente as string,
    requiere_handoff: true,
    razon_handoff: trigger.razon,
    metadata: {
      ...trigger.metadata,
      handoff_time: new Date().toISOString(),
      is_immediate: isImmediate,
    },
  }).then(() => {
    // Log exitoso
  }).catch((error) => {
    console.error('Error registrando handoff:', error)
  })
}


