/**
 * Tipos TypeScript para el sistema de IA/RAG
 */

export interface KnowledgeBaseItem {
  id: string
  user_id: string
  contenido: string
  metadata: Record<string, unknown>
  embedding?: number[]
  tipo: 'producto' | 'servicio' | 'proceso' | 'pregunta_frecuente' | 'politica' | 'compliance'
  categoria?: string
  tags?: string[]
  activo: boolean
  created_at: string
  updated_at: string
}

export interface ContextQuery {
  query: string
  userId: string
  limit?: number
  tipo?: KnowledgeBaseItem['tipo']
  categoria?: string
  tags?: string[]
}

export interface ContextResult {
  items: KnowledgeBaseItem[]
  query_embedding: number[]
  scores: number[]
  total_results: number
}

export interface PromptContext {
  user_context: string
  business_context: string
  relevant_knowledge: KnowledgeBaseItem[]
  conversation_history?: Array<{
    role: 'user' | 'assistant'
    content: string
    timestamp: string
  }>
}

export interface AgentResponse {
  response: string
  context_used: string[]
  confidence_score: number
  requires_handoff: boolean
  intent_detected?: string
  suggested_actions?: string[]
}














