/**
 * Decoy Offer - Oferta Cebo
 * Ofrece diagnóstico gratuito o bot simple para capturar lead
 * Luego vende la transformación total
 */

import { createClient } from '@/lib/supabase/server'
import { getWhatsAppOperator } from '@/lib/agents/actions/whatsapp-operator'
import { calculateDeterministicScore } from './scoring'

export interface DecoyOffer {
  id: string
  type: 'diagnostico_gratuito' | 'bot_simple' | 'consulta_express'
  title: string
  description: string
  value: string // Valor percibido
  duration: string // Duración estimada
  nextStep: string // Próximo paso después del decoy
}

export interface DecoyOfferResult {
  offerAccepted: boolean
  leadId?: string
  nextAction?: 'schedule_call' | 'send_bot' | 'send_diagnostic'
  message?: string
}

/**
 * Ofertas Decoy disponibles
 */
const DECOY_OFFERS: DecoyOffer[] = [
  {
    id: 'diagnostico-gratuito',
    type: 'diagnostico_gratuito',
    title: 'Diagnóstico Gratuito de Tu Negocio',
    description: 'Analizamos tus procesos, herramientas y oportunidades de automatización. Sin compromiso.',
    value: 'Valor: $50,000 ARS - GRATIS para ti',
    duration: '15 minutos',
    nextStep: 'Luego te mostramos cómo ROGERS IA puede transformar tu negocio',
  },
  {
    id: 'bot-simple',
    type: 'bot_simple',
    title: 'Bot de WhatsApp Gratis (Prueba)',
    description: 'Un bot básico que responde preguntas frecuentes. Sin código, sin complicaciones.',
    value: 'Valor: $30,000 ARS - GRATIS para ti',
    duration: 'Configuración en 5 minutos',
    nextStep: 'Luego te mostramos el poder completo de ROGERS IA',
  },
  {
    id: 'consulta-express',
    type: 'consulta_express',
    title: 'Consulta Express (10 minutos)',
    description: 'Una llamada rápida para entender tu negocio y mostrarte cómo ROGERS IA puede ayudarte.',
    value: 'Valor: $25,000 ARS - GRATIS para ti',
    duration: '10 minutos',
    nextStep: 'Luego te mostramos el plan completo de transformación',
  },
]

/**
 * Selecciona la mejor oferta decoy basada en el perfil del lead
 */
export function selectBestDecoyOffer(leadData: {
  painLevel?: number
  budget?: number
  urgency?: 'high' | 'medium' | 'low'
}): DecoyOffer {
  // Si hay alto dolor, ofrecer diagnóstico (más valioso)
  if (leadData.painLevel && leadData.painLevel > 70) {
    return DECOY_OFFERS[0] // Diagnóstico gratuito
  }

  // Si hay urgencia alta, ofrecer bot simple (más rápido)
  if (leadData.urgency === 'high') {
    return DECOY_OFFERS[1] // Bot simple
  }

  // Por defecto, consulta express (más fácil de aceptar)
  return DECOY_OFFERS[2] // Consulta express
}

/**
 * Presenta oferta decoy a un lead
 */
export async function presentDecoyOffer(
  userId: string,
  clientId: string,
  offerId?: string
): Promise<DecoyOfferResult> {
  const supabase = await createClient()

  // Obtener datos del cliente
  const { data: client } = await supabase
    .from('clients')
    .select('*')
    .eq('id', clientId)
    .single()

  if (!client) {
    throw new Error('Cliente no encontrado')
  }

  // Calcular scoring para determinar mejor oferta
  const scoring = await calculateDeterministicScore({
    dolor: client.score_calificacion || 50,
    pago: 50, // Asumimos medio
    facilidad: 50,
    riesgo: 30,
  })

  // Seleccionar oferta
  const offer = offerId
    ? DECOY_OFFERS.find((o) => o.id === offerId) || selectBestDecoyOffer({
        painLevel: scoring.factores.dolor,
        urgency: scoring.scoreTotal > 70 ? 'high' : 'medium',
      })
    : selectBestDecoyOffer({
        painLevel: scoring.factores.dolor,
        urgency: scoring.scoreTotal > 70 ? 'high' : 'medium',
      })

  // Construir mensaje de oferta
  const message = buildDecoyMessage(offer)

  // Enviar por WhatsApp si está disponible
  let messageSent = false
  if (client.whatsapp) {
    const operator = getWhatsAppOperator()
    messageSent = await operator.sendWhatsAppMessage(client.whatsapp, message)
  }

  // Registrar oferta presentada
  await supabase.from('agent_logs').insert({
    user_id: userId,
    client_id: clientId,
    tipo_evento: 'decoy_offer_presented',
    metadata: {
      offer_id: offer.id,
      offer_type: offer.type,
      message_sent: messageSent,
      scoring: scoring.scoreTotal,
    },
  })

  // Determinar siguiente acción
  let nextAction: 'schedule_call' | 'send_bot' | 'send_diagnostic'
  switch (offer.type) {
    case 'diagnostico_gratuito':
      nextAction = 'send_diagnostic'
      break
    case 'bot_simple':
      nextAction = 'send_bot'
      break
    case 'consulta_express':
      nextAction = 'schedule_call'
      break
  }

  return {
    offerAccepted: messageSent,
    leadId: clientId,
    nextAction,
    message: offer.nextStep,
  }
}

/**
 * Construye mensaje de oferta decoy
 */
function buildDecoyMessage(offer: DecoyOffer): string {
  return `🎁 OFERTA ESPECIAL - ${offer.title}\n\n` +
    `${offer.description}\n\n` +
    `💰 ${offer.value}\n` +
    `⏱️ ${offer.duration}\n\n` +
    `¿Te interesa? Responde "SÍ" y te contacto ahora mismo.\n\n` +
    `ROGERS IA`
}

/**
 * Procesa aceptación de oferta decoy
 */
export async function processDecoyAcceptance(
  userId: string,
  clientId: string,
  offerId: string
): Promise<{
  processed: boolean
  actionTaken: string
  upsellMessage?: string
}> {
  const supabase = await createClient()

  const offer = DECOY_OFFERS.find((o) => o.id === offerId)
  if (!offer) {
    throw new Error('Oferta no encontrada')
  }

  // Obtener datos del cliente
  const { data: client } = await supabase
    .from('clients')
    .select('*')
    .eq('id', clientId)
    .single()

  if (!client) {
    throw new Error('Cliente no encontrado')
  }

  // Ejecutar acción según tipo de oferta
  let actionTaken: string
  let upsellMessage: string | undefined

  switch (offer.type) {
    case 'diagnostico_gratuito':
      // Generar diagnóstico automático
      actionTaken = 'Diagnóstico generado automáticamente'
      upsellMessage = buildUpsellMessage('diagnostico', client.score_calificacion || 0)
      break

    case 'bot_simple':
      // Configurar bot simple
      actionTaken = 'Bot simple configurado'
      upsellMessage = buildUpsellMessage('bot', client.score_calificacion || 0)
      break

    case 'consulta_express':
      // Agendar llamada
      actionTaken = 'Llamada agendada'
      upsellMessage = buildUpsellMessage('consulta', client.score_calificacion || 0)
      break
  }

  // Registrar aceptación
  await supabase.from('agent_logs').insert({
    user_id: userId,
    client_id: clientId,
    tipo_evento: 'decoy_offer_accepted',
    metadata: {
      offer_id: offerId,
      action_taken: actionTaken,
      upsell_presented: !!upsellMessage,
    },
  })

  // Enviar upsell si hay mensaje
  if (upsellMessage && client.whatsapp) {
    const operator = getWhatsAppOperator()
    await operator.sendWhatsAppMessage(client.whatsapp, upsellMessage)
  }

  return {
    processed: true,
    actionTaken,
    upsellMessage,
  }
}

/**
 * Construye mensaje de upsell después del decoy
 */
function buildUpsellMessage(type: string, score: number): string {
  const baseMessage = `🚀 ¡Excelente! Ya tienes acceso a tu ${type === 'diagnostico' ? 'diagnóstico' : type === 'bot' ? 'bot simple' : 'consulta'}.\n\n`

  if (score > 70) {
    return baseMessage +
      `Tu negocio tiene un potencial enorme. ¿Querés ver cómo ROGERS IA puede transformarlo completamente?\n\n` +
      `Te muestro el plan completo de automatización. Responde "TRANSFORMAR" para más info.`
  } else {
    return baseMessage +
      `Esto es solo el comienzo. ROGERS IA puede hacer mucho más por tu negocio.\n\n` +
      `¿Querés ver el plan completo? Responde "PLAN" para más info.`
  }
}













