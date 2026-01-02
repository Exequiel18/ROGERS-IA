/**
 * Servicio de Scoring Determinista
 * Basado en Deep Research Pack (Python)
 * Fórmula: Dolor 35% + Pago 35% + Facilidad 25% - Riesgo 15%
 * 
 * Este servicio jerarquiza oportunidades de negocio de forma objetiva
 */

export interface ScoringFactors {
  dolor: number // 0-100: Nivel de dolor/presión del cliente
  pago: number // 0-100: Capacidad y disposición de pago
  facilidad: number // 0-100: Facilidad de implementación/venta
  riesgo: number // 0-100: Riesgo de pérdida o complicación (se resta)
}

export interface ScoringResult {
  scoreTotal: number // 0-100: Score final
  scoreBreakdown: {
    dolorScore: number
    pagoScore: number
    facilidadScore: number
    riesgoPenalty: number
  }
  nivel: 'alto' | 'medio' | 'bajo' | 'descartar'
  recomendacion: string
  factores: ScoringFactors
}

// Pesos de la fórmula determinista
const WEIGHTS = {
  DOLOR: 0.35, // 35%
  PAGO: 0.35, // 35%
  FACILIDAD: 0.25, // 25%
  RIESGO: 0.15, // 15% (se resta)
} as const

// Umbrales de clasificación
const THRESHOLDS = {
  ALTO: 70,
  MEDIO: 50,
  BAJO: 30,
} as const

/**
 * Calcula el score determinista de una oportunidad
 */
export function calculateDeterministicScore(
  factores: ScoringFactors
): ScoringResult {
  // Validar que los factores estén en rango 0-100
  const validatedFactors = {
    dolor: Math.max(0, Math.min(100, factores.dolor)),
    pago: Math.max(0, Math.min(100, factores.pago)),
    facilidad: Math.max(0, Math.min(100, factores.facilidad)),
    riesgo: Math.max(0, Math.min(100, factores.riesgo)),
  }

  // Calcular componentes del score
  const dolorScore = validatedFactors.dolor * WEIGHTS.DOLOR
  const pagoScore = validatedFactors.pago * WEIGHTS.PAGO
  const facilidadScore = validatedFactors.facilidad * WEIGHTS.FACILIDAD
  const riesgoPenalty = validatedFactors.riesgo * WEIGHTS.RIESGO

  // Score total (riesgo se resta)
  const scoreTotal = Math.max(
    0,
    Math.min(100, dolorScore + pagoScore + facilidadScore - riesgoPenalty)
  )

  // Determinar nivel
  let nivel: ScoringResult['nivel']
  let recomendacion: string

  if (scoreTotal >= THRESHOLDS.ALTO) {
    nivel = 'alto'
    recomendacion =
      'Oportunidad de alto valor. Priorizar contacto inmediato y seguimiento proactivo.'
  } else if (scoreTotal >= THRESHOLDS.MEDIO) {
    nivel = 'medio'
    recomendacion =
      'Oportunidad viable. Incluir en campaña de nurturing y seguimiento regular.'
  } else if (scoreTotal >= THRESHOLDS.BAJO) {
    nivel = 'bajo'
    recomendacion =
      'Oportunidad de bajo valor. Mantener en base pero no priorizar recursos.'
  } else {
    nivel = 'descartar'
    recomendacion =
      'Oportunidad no viable. Considerar aplicar Kill Criteria y descartar.'
  }

  return {
    scoreTotal: Math.round(scoreTotal * 100) / 100, // Redondear a 2 decimales
    scoreBreakdown: {
      dolorScore: Math.round(dolorScore * 100) / 100,
      pagoScore: Math.round(pagoScore * 100) / 100,
      facilidadScore: Math.round(facilidadScore * 100) / 100,
      riesgoPenalty: Math.round(riesgoPenalty * 100) / 100,
    },
    nivel,
    recomendacion,
    factores: validatedFactors,
  }
}

/**
 * Evalúa factores de scoring desde datos de un cliente
 */
export function evaluateClientScoringFactors(clientData: {
  conversaciones_count?: number
  ultima_interaccion_dias?: number
  intencion_compra?: 'alta' | 'media' | 'baja' | 'ninguna'
  presupuesto_mencionado?: number
  urgencia_expresada?: boolean
  fuente_lead?: string
  score_actual?: number
}): ScoringFactors {
  // Factor DOLOR (35%)
  let dolor = 0

  // Urgencia expresada aumenta dolor
  if (clientData.urgencia_expresada) {
    dolor += 40
  }

  // Múltiples conversaciones indican necesidad persistente
  if (clientData.conversaciones_count && clientData.conversaciones_count > 3) {
    dolor += 30
  }

  // Interacción reciente indica interés activo
  if (
    clientData.ultima_interaccion_dias !== undefined &&
    clientData.ultima_interaccion_dias <= 7
  ) {
    dolor += 30
  }

  // Factor PAGO (35%)
  let pago = 0

  // Presupuesto mencionado indica capacidad
  if (clientData.presupuesto_mencionado) {
    if (clientData.presupuesto_mencionado > 100000) {
      pago = 80
    } else if (clientData.presupuesto_mencionado > 50000) {
      pago = 60
    } else if (clientData.presupuesto_mencionado > 20000) {
      pago = 40
    } else {
      pago = 20
    }
  }

  // Intención de compra alta
  if (clientData.intencion_compra === 'alta') {
    pago = Math.max(pago, 70)
  } else if (clientData.intencion_compra === 'media') {
    pago = Math.max(pago, 50)
  } else if (clientData.intencion_compra === 'baja') {
    pago = Math.max(pago, 30)
  }

  // Factor FACILIDAD (25%)
  let facilidad = 50 // Base neutral

  // Fuentes de lead de calidad
  if (clientData.fuente_lead === 'referido') {
    facilidad += 30
  } else if (clientData.fuente_lead === 'whatsapp') {
    facilidad += 20
  } else if (clientData.fuente_lead === 'web') {
    facilidad += 10
  }

  // Score actual alto indica facilidad previa
  if (clientData.score_actual && clientData.score_actual > 70) {
    facilidad += 20
  }

  // Factor RIESGO (15% - se resta)
  let riesgo = 0

  // Sin interacción por mucho tiempo aumenta riesgo
  if (
    clientData.ultima_interaccion_dias !== undefined &&
    clientData.ultima_interaccion_dias > 90
  ) {
    riesgo += 50
  }

  // Sin intención de compra aumenta riesgo
  if (clientData.intencion_compra === 'ninguna') {
    riesgo += 40
  }

  // Score actual muy bajo aumenta riesgo
  if (clientData.score_actual && clientData.score_actual < 20) {
    riesgo += 30
  }

  return {
    dolor: Math.min(100, dolor),
    pago: Math.min(100, pago),
    facilidad: Math.min(100, facilidad),
    riesgo: Math.min(100, riesgo),
  }
}

/**
 * Calcula y actualiza el score de un cliente
 */
export async function calculateAndUpdateClientScore(
  clientId: string
): Promise<ScoringResult> {
  const { createClient } = await import('@/lib/supabase/server')
  const supabase = await createClient()

  // Obtener datos del cliente
  const { data: client, error: clientError } = await supabase
    .from('clients')
    .select('*')
    .eq('id', clientId)
    .single()

  if (clientError || !client) {
    throw new Error('Cliente no encontrado')
  }

  // Obtener conversaciones del cliente
  const { data: conversaciones } = await supabase
    .from('conversaciones')
    .select('*')
    .eq('client_id', clientId)

  const conversacionesCount = conversaciones?.length || 0

  // Calcular días desde última interacción
  const ultimaInteraccion = conversaciones?.[0]?.ultimo_mensaje_at
    ? new Date(conversaciones[0].ultimo_mensaje_at)
    : new Date(client.created_at)

  const ultimaInteraccionDias = Math.floor(
    (Date.now() - ultimaInteraccion.getTime()) / (1000 * 60 * 60 * 24)
  )

  // Obtener agent_logs para detectar intención
  const { data: logs } = await supabase
    .from('agent_logs')
    .select('intencion_detectada')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })
    .limit(5)

  const intencionDetectada = logs?.[0]?.intencion_detectada || 'ninguna'
  const intencionCompra =
    intencionDetectada === 'compra'
      ? 'alta'
      : intencionDetectada === 'reserva_turno'
      ? 'media'
      : 'ninguna'

  // Evaluar factores
  const factores = evaluateClientScoringFactors({
    conversaciones_count: conversacionesCount,
    ultima_interaccion_dias: ultimaInteraccionDias,
    intencion_compra: intencionCompra as any,
    fuente_lead: client.fuente_lead,
    score_actual: client.score_calificacion,
  })

  // Calcular score
  const resultado = calculateDeterministicScore(factores)

  // Actualizar score en la base de datos
  await supabase
    .from('clients')
    .update({
      score_calificacion: Math.round(resultado.scoreTotal),
      updated_at: new Date().toISOString(),
    })
    .eq('id', clientId)

  return resultado
}

/**
 * Obtiene oportunidades ordenadas por score (alto a bajo)
 */
export async function getRankedOpportunities(
  userId: string,
  limit: number = 50
): Promise<Array<{
  clientId: string
  clientName: string
  score: number
  nivel: ScoringResult['nivel']
  recomendacion: string
}>> {
  const { createClient } = await import('@/lib/supabase/server')
  const supabase = await createClient()

  // Obtener todos los clientes activos
  const { data: clients } = await supabase
    .from('clients')
    .select('id, nombre, apellido, score_calificacion')
    .eq('user_id', userId)
    .eq('estado', 'activo')
    .order('score_calificacion', { ascending: false })
    .limit(limit)

  if (!clients) {
    return []
  }

  // Calcular scores actualizados para cada cliente
  const oportunidades = await Promise.all(
    clients.map(async (client) => {
      const resultado = await calculateAndUpdateClientScore(client.id)

      return {
        clientId: client.id,
        clientName: `${client.nombre} ${client.apellido || ''}`.trim(),
        score: resultado.scoreTotal,
        nivel: resultado.nivel,
        recomendacion: resultado.recomendacion,
      }
    })
  )

  // Ordenar por score (alto a bajo)
  return oportunidades.sort((a, b) => b.score - a.score)
}














