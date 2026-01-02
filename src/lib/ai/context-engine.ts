/**
 * Motor RAG Principal - El Cerebro de Contexto
 * Resuelve el "Problema del Contexto" permitiendo que la IA razone con datos reales
 */

import { searchKnowledgeBase } from './vector-search'
import { buildSystemPrompt, buildUserPrompt, analyzeAgentResponse } from './prompt-builder'
import type { ContextQuery, PromptContext, AgentResponse, KnowledgeBaseItem } from '@/types/ai'

export interface ContextEngineOptions {
  maxKnowledgeItems?: number
  minSimilarityScore?: number
  includeConversationHistory?: boolean
}

const DEFAULT_OPTIONS: Required<ContextEngineOptions> = {
  maxKnowledgeItems: 5,
  minSimilarityScore: 0.7,
  includeConversationHistory: true,
}

/**
 * Motor principal de contexto RAG
 */
export class ContextEngine {
  private options: Required<ContextEngineOptions>

  constructor(options: ContextEngineOptions = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options }
  }

  /**
   * Obtiene contexto relevante para una query del usuario
   */
  async getContext(query: string, userId: string): Promise<PromptContext> {
    // Buscar en knowledge_base
    const searchResults = await searchKnowledgeBase({
      query,
      userId,
      limit: this.options.maxKnowledgeItems,
    })

    // Filtrar por score mínimo
    const relevantKnowledge = searchResults.items.filter((_, index) => {
      const score = searchResults.scores[index] || 0
      return score >= this.options.minSimilarityScore
    })

    // Construir contexto del negocio
    const businessContext = this.buildBusinessContext(relevantKnowledge)

    return {
      user_context: `Usuario: ${userId}`,
      business_context: businessContext,
      relevant_knowledge: relevantKnowledge,
    }
  }

  /**
   * Construye el contexto completo para el agente IA
   */
  async buildFullContext(
    userMessage: string,
    userId: string,
    conversationHistory?: Array<{
      role: 'user' | 'assistant'
      content: string
      timestamp: string
    }>
  ): Promise<{
    systemPrompt: string
    userPrompt: string
    contextUsed: string[]
  }> {
    // Obtener contexto RAG
    const context = await this.getContext(userMessage, userId)

    // Construir prompts
    const promptContext: PromptContext = {
      ...context,
      conversation_history: this.options.includeConversationHistory
        ? conversationHistory
        : undefined,
    }

    const systemPrompt = buildSystemPrompt(promptContext)
    const userPrompt = buildUserPrompt(userMessage)

    // IDs de knowledge_base usados
    const contextUsed = context.relevant_knowledge.map(item => item.id)

    return {
      systemPrompt,
      userPrompt,
      contextUsed,
    }
  }

  /**
   * Procesa respuesta del agente y genera AgentResponse estructurado
   */
  async processAgentResponse(
    agentRawResponse: string,
    contextUsed: string[],
    userMessage: string
  ): Promise<AgentResponse> {
    // Analizar respuesta
    const analysis = analyzeAgentResponse(agentRawResponse, contextUsed)

    return {
      response: agentRawResponse,
      context_used: contextUsed,
      confidence_score: analysis.confidenceScore,
      requires_handoff: analysis.requiresHandoff,
      intent_detected: analysis.intent,
      suggested_actions: analysis.suggestedActions,
    }
  }

  /**
   * Construye contexto del negocio desde knowledge items
   */
  private buildBusinessContext(knowledge: KnowledgeBaseItem[]): string {
    if (knowledge.length === 0) {
      return 'No hay información específica del negocio disponible en la base de conocimiento.'
    }

    const sections = knowledge.map((item, index) => {
      let section = `[${index + 1}] ${item.contenido}`
      
      if (item.tipo) {
        section += `\n   Tipo: ${item.tipo}`
      }
      
      if (item.categoria) {
        section += ` | Categoría: ${item.categoria}`
      }
      
      if (item.tags && item.tags.length > 0) {
        section += ` | Tags: ${item.tags.join(', ')}`
      }

      return section
    })

    return sections.join('\n\n')
  }

  /**
   * Agrega nuevo conocimiento a la base
   */
  async addKnowledge(
    userId: string,
    contenido: string,
    tipo: KnowledgeBaseItem['tipo'],
    metadata: Record<string, unknown> = {}
  ): Promise<string> {
    const { saveEmbeddingToKnowledgeBase } = await import('./embeddings')
    return await saveEmbeddingToKnowledgeBase(userId, contenido, metadata, tipo)
  }
}

/**
 * Instancia singleton del ContextEngine
 */
let contextEngineInstance: ContextEngine | null = null

export function getContextEngine(options?: ContextEngineOptions): ContextEngine {
  if (!contextEngineInstance) {
    contextEngineInstance = new ContextEngine(options)
  }
  return contextEngineInstance
}














