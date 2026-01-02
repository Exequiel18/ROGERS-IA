/**
 * Búsqueda semántica vectorial en Supabase
 * Usa pgvector con cosine similarity
 */

import { createClient } from '@/lib/supabase/server'
import { generateEmbedding } from './embeddings'
import type { ContextQuery, ContextResult, KnowledgeBaseItem } from '@/types/ai'

const DEFAULT_LIMIT = 5
const MIN_SIMILARITY_SCORE = 0.7

/**
 * Busca en knowledge_base usando búsqueda vectorial semántica
 */
export async function searchKnowledgeBase(
  query: ContextQuery
): Promise<ContextResult> {
  const supabase = await createClient()
  const limit = query.limit || DEFAULT_LIMIT

  // Generar embedding de la query
  const queryEmbedding = await generateEmbedding(query.query)

  // Construir query de Supabase
  let supabaseQuery = supabase
    .from('knowledge_base')
    .select('*')
    .eq('user_id', query.userId)
    .eq('activo', true)
    .limit(limit)

  // Filtros opcionales
  if (query.tipo) {
    supabaseQuery = supabaseQuery.eq('tipo', query.tipo)
  }

  if (query.categoria) {
    supabaseQuery = supabaseQuery.eq('categoria', query.categoria)
  }

  if (query.tags && query.tags.length > 0) {
    supabaseQuery = supabaseQuery.overlaps('tags', query.tags)
  }

  // Búsqueda vectorial usando cosine similarity
  // Supabase pgvector usa la función match_vectors o rpc personalizada
  const { data, error } = await supabase.rpc('match_knowledge_base', {
    query_embedding: queryEmbedding,
    match_threshold: MIN_SIMILARITY_SCORE,
    match_count: limit,
    user_id_param: query.userId,
    tipo_param: query.tipo || null,
  })

  if (error) {
    // Fallback a búsqueda por texto si la función RPC no existe
    console.warn('RPC match_knowledge_base no disponible, usando fallback')
    return await searchKnowledgeBaseFallback(query)
  }

  // Procesar resultados
  const items: KnowledgeBaseItem[] = (data || []).map((item: any) => ({
    id: item.id,
    user_id: item.user_id,
    contenido: item.contenido,
    metadata: item.metadata || {},
    embedding: item.embedding,
    tipo: item.tipo,
    categoria: item.categoria,
    tags: item.tags || [],
    activo: item.activo,
    created_at: item.created_at,
    updated_at: item.updated_at,
  }))

  const scores = (data || []).map((item: any) => item.similarity || 0)

  return {
    items,
    query_embedding: queryEmbedding,
    scores,
    total_results: items.length,
  }
}

/**
 * Fallback: búsqueda por texto si vectorial no está disponible
 */
async function searchKnowledgeBaseFallback(
  query: ContextQuery
): Promise<ContextResult> {
  const supabase = await createClient()
  const limit = query.limit || DEFAULT_LIMIT

  let supabaseQuery = supabase
    .from('knowledge_base')
    .select('*')
    .eq('user_id', query.userId)
    .eq('activo', true)
    .ilike('contenido', `%${query.query}%`)
    .limit(limit)

  if (query.tipo) {
    supabaseQuery = supabaseQuery.eq('tipo', query.tipo)
  }

  const { data, error } = await supabaseQuery

  if (error) {
    throw new Error(`Error en búsqueda fallback: ${error.message}`)
  }

  const items: KnowledgeBaseItem[] = (data || []).map((item: any) => ({
    id: item.id,
    user_id: item.user_id,
    contenido: item.contenido,
    metadata: item.metadata || {},
    tipo: item.tipo,
    categoria: item.categoria,
    tags: item.tags || [],
    activo: item.activo,
    created_at: item.created_at,
    updated_at: item.updated_at,
  }))

  return {
    items,
    query_embedding: [],
    scores: items.map(() => 0.8), // Score por defecto
    total_results: items.length,
  }
}

/**
 * Función RPC para Supabase (debe crearse en la base de datos)
 * 
 * CREATE OR REPLACE FUNCTION match_knowledge_base(
 *   query_embedding vector(1536),
 *   match_threshold float,
 *   match_count int,
 *   user_id_param uuid,
 *   tipo_param text
 * )
 * RETURNS TABLE (
 *   id uuid,
 *   user_id uuid,
 *   contenido text,
 *   metadata jsonb,
 *   embedding vector(1536),
 *   tipo text,
 *   categoria text,
 *   tags text[],
 *   activo boolean,
 *   created_at timestamptz,
 *   updated_at timestamptz,
 *   similarity float
 * )
 * LANGUAGE plpgsql
 * AS $$
 * BEGIN
 *   RETURN QUERY
 *   SELECT
 *     kb.*,
 *     1 - (kb.embedding <=> query_embedding) as similarity
 *   FROM knowledge_base kb
 *   WHERE kb.user_id = user_id_param
 *     AND kb.activo = true
 *     AND (tipo_param IS NULL OR kb.tipo = tipo_param)
 *     AND 1 - (kb.embedding <=> query_embedding) > match_threshold
 *   ORDER BY kb.embedding <=> query_embedding
 *   LIMIT match_count;
 * END;
 * $$;
 */














