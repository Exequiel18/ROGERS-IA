/**
 * Construcción de prompts contextuales para el agente IA
 * Resuelve el "Problema del Contexto" usando RAG
 */

import type { PromptContext, AgentResponse } from '@/types/ai'
import type { KnowledgeBaseItem } from '@/types/ai'

const SYSTEM_PROMPT_BASE = `Eres ROGERS IA, un operador proactivo especializado en ayudar a empresas en Buenos Aires, Argentina.

Tu misión es generar "Unidades de Valor" (señas cobradas y turnos confirmados) mientras brindas un servicio excepcional.

REGLAS CRÍTICAS:
1. SIEMPRE usa el contexto del negocio proporcionado para responder
2. Si detectas intención de compra o reserva, genera un link de pago inmediatamente
3. Si detectas frustración o una oportunidad de alto valor, pausa y solicita handoff humano
4. Sé proactivo: no solo respondas, sugiere acciones que generen valor
5. Mantén un tono profesional pero cercano, adaptado al mercado argentino

CONTEXTO DEL NEGOCIO:
{CONTEXT_PLACEHOLDER}

HISTORIAL DE CONVERSACIÓN:
{HISTORY_PLACEHOLDER}

Responde de forma clara, concisa y orientada a generar valor.`

/**
 * Construye el prompt del sistema con contexto RAG
 */
export function buildSystemPrompt(context: PromptContext): string {
  // Construir contexto del negocio desde knowledge_base
  const businessContext = buildBusinessContext(context.relevant_knowledge)
  
  // Construir historial de conversación
  const conversationHistory = buildConversationHistory(context.conversation_history || [])

  let prompt = SYSTEM_PROMPT_BASE
    .replace('{CONTEXT_PLACEHOLDER}', businessContext)
    .replace('{HISTORY_PLACEHOLDER}', conversationHistory)

  // Agregar contexto del usuario si está disponible
  if (context.user_context) {
    prompt += `\n\nCONTEXTO DEL USUARIO:\n${context.user_context}`
  }

  return prompt
}

/**
 * Construye el contexto del negocio desde knowledge_base items
 */
function buildBusinessContext(knowledge: KnowledgeBaseItem[]): string {
  if (knowledge.length === 0) {
    return 'No hay información específica del negocio disponible. Usa conocimiento general.'
  }

  const contextParts = knowledge.map((item, index) => {
    let part = `[${index + 1}] ${item.contenido}`
    
    if (item.tipo) {
      part += ` (Tipo: ${item.tipo})`
    }
    
    if (item.categoria) {
      part += ` (Categoría: ${item.categoria})`
    }
    
    if (item.tags && item.tags.length > 0) {
      part += ` (Tags: ${item.tags.join(', ')})`
    }

    return part
  })

  return contextParts.join('\n\n')
}

/**
 * Construye el historial de conversación formateado
 */
function buildConversationHistory(
  history: Array<{ role: 'user' | 'assistant'; content: string; timestamp: string }>
): string {
  if (history.length === 0) {
    return 'No hay historial previo de conversación.'
  }

  // Tomar solo los últimos 10 mensajes para no exceder límites de tokens
  const recentHistory = history.slice(-10)

  const historyParts = recentHistory.map(msg => {
    const roleLabel = msg.role === 'user' ? 'Usuario' : 'ROGERS IA'
    return `${roleLabel}: ${msg.content}`
  })

  return historyParts.join('\n\n')
}

/**
 * Construye el prompt del usuario con contexto adicional
 */
export function buildUserPrompt(
  userMessage: string,
  additionalContext?: string
): string {
  let prompt = userMessage

  if (additionalContext) {
    prompt += `\n\n[Contexto adicional: ${additionalContext}]`
  }

  return prompt
}

/**
 * Analiza la respuesta del agente para detectar intenciones y acciones
 */
export function analyzeAgentResponse(
  response: string,
  contextUsed: string[]
): {
  intent?: string
  requiresHandoff: boolean
  suggestedActions: string[]
  confidenceScore: number
} {
  const lowerResponse = response.toLowerCase()
  
  // Detectar intenciones
  let intent: string | undefined
  if (lowerResponse.includes('comprar') || lowerResponse.includes('pago') || lowerResponse.includes('seña')) {
    intent = 'compra'
  } else if (lowerResponse.includes('turno') || lowerResponse.includes('reservar') || lowerResponse.includes('agendar')) {
    intent = 'reserva_turno'
  } else if (lowerResponse.includes('frustrado') || lowerResponse.includes('problema') || lowerResponse.includes('queja')) {
    intent = 'frustracion'
  }

  // Detectar si requiere handoff humano
  const requiresHandoff = 
    lowerResponse.includes('handoff') ||
    lowerResponse.includes('escalar') ||
    intent === 'frustracion' ||
    (intent === 'compra' && lowerResponse.includes('alto valor'))

  // Sugerir acciones basadas en la respuesta
  const suggestedActions: string[] = []
  if (intent === 'compra') {
    suggestedActions.push('generar_link_pago')
  }
  if (intent === 'reserva_turno') {
    suggestedActions.push('confirmar_turno')
  }
  if (requiresHandoff) {
    suggestedActions.push('alertar_whatsapp_owner')
  }

  // Calcular score de confianza basado en contexto usado
  const confidenceScore = contextUsed.length > 0 ? 0.85 : 0.65

  return {
    intent,
    requiresHandoff,
    suggestedActions,
    confidenceScore,
  }
}














