/**
 * Generación de embeddings para RAG
 * Soporta vectores de 1536 dimensiones (OpenAI ada-002)
 */

import { createClient } from '@/lib/supabase/server'
import type { KnowledgeBaseItem } from '@/types/ai'

export interface EmbeddingOptions {
  model?: 'text-embedding-ada-002' | 'text-embedding-3-small' | 'text-embedding-3-large'
  dimensions?: number
}

const DEFAULT_DIMENSIONS = 1536

/**
 * Genera embedding usando OpenAI API
 * NOTA: Requiere OPENAI_API_KEY en variables de entorno
 */
export async function generateEmbedding(
  text: string,
  options: EmbeddingOptions = {}
): Promise<number[]> {
  const apiKey = process.env.OPENAI_API_KEY

  if (!apiKey) {
    throw new Error('OPENAI_API_KEY no configurada en variables de entorno')
  }

  const model = options.model || 'text-embedding-ada-002'
  const dimensions = options.dimensions || DEFAULT_DIMENSIONS

  try {
    const response = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        input: text,
        dimensions: model.startsWith('text-embedding-3') ? dimensions : undefined,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`OpenAI API error: ${error.error?.message || 'Unknown error'}`)
    }

    const data = await response.json()
    return data.data[0].embedding
  } catch (error) {
    console.error('Error generando embedding:', error)
    throw error
  }
}

/**
 * Genera embeddings en batch para múltiples textos
 */
export async function generateEmbeddingsBatch(
  texts: string[],
  options: EmbeddingOptions = {}
): Promise<number[][]> {
  const embeddings = await Promise.all(
    texts.map(text => generateEmbedding(text, options))
  )
  return embeddings
}

/**
 * Guarda embedding en knowledge_base de Supabase
 */
export async function saveEmbeddingToKnowledgeBase(
  userId: string,
  contenido: string,
  metadata: Record<string, unknown> = {},
  tipo: KnowledgeBaseItem['tipo'] = 'pregunta_frecuente'
): Promise<string> {
  const supabase = await createClient()
  
  // Generar embedding
  const embedding = await generateEmbedding(contenido)

  // Guardar en Supabase
  const { data, error } = await supabase
    .from('knowledge_base')
    .insert({
      user_id: userId,
      contenido,
      metadata,
      embedding,
      tipo,
      activo: true,
    })
    .select('id')
    .single()

  if (error) {
    throw new Error(`Error guardando en knowledge_base: ${error.message}`)
  }

  return data.id
}

import type { KnowledgeBaseItem } from '@/types/ai'

