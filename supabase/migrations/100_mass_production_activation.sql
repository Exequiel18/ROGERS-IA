-- ============================================================
-- ACTIVACIÓN MASIVA: NÚCLEO FINANCIERO + RAG SEMÁNTICO
-- Ejecutar en SQL Editor de Supabase
-- ============================================================

BEGIN;

-- 1. MEJORA FINANCIERA (ROI Transparente)
ALTER TABLE public.valor_tracking 
ADD COLUMN IF NOT EXISTS comision DECIMAL(12,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS monto_neto DECIMAL(12,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS tasa_comision DECIMAL(5,4) DEFAULT 0.0350;

COMMENT ON COLUMN public.valor_tracking.monto_neto IS 'Monto después de comisiones de Mercado Pago';

-- 2. INFRAESTRUCTURA RAG (Búsqueda por Texto + Semántica)

-- Función match_knowledge (Búsqueda por texto para n8n si no hay vectores listos)
CREATE OR REPLACE FUNCTION match_knowledge(
  query_text text,
  match_threshold float DEFAULT 0.1,
  match_count int DEFAULT 5
)
RETURNS TABLE (
  id uuid,
  user_id uuid,
  contenido text,
  metadata jsonb,
  tipo text,
  categoria text,
  tags text[],
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    kb.id,
    kb.user_id,
    kb.contenido,
    kb.metadata,
    kb.tipo,
    kb.categoria,
    kb.tags,
    ts_rank_cd(to_tsvector('spanish', kb.contenido), plainto_tsquery('spanish', query_text))::float as similarity
  FROM knowledge_base kb
  WHERE to_tsvector('spanish', kb.contenido) @@ plainto_tsquery('spanish', query_text)
     OR kb.contenido ILIKE '%' || query_text || '%'
  ORDER BY similarity DESC
  LIMIT match_count;
END;
$$;

-- Función match_knowledge_base (Búsqueda Vectorial de Alta Precisión)
CREATE OR REPLACE FUNCTION match_knowledge_base(
  query_embedding vector(1536),
  match_threshold float,
  match_count int,
  user_id_param uuid,
  tipo_param text DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  user_id uuid,
  contenido text,
  metadata jsonb,
  embedding vector(1536),
  tipo text,
  categoria text,
  tags text[],
  activo boolean,
  created_at timestamptz,
  updated_at timestamptz,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    kb.*,
    1 - (kb.embedding <=> query_embedding) as similarity
  FROM knowledge_base kb
  WHERE kb.user_id = user_id_param
    AND kb.activo = true
    AND (tipo_param IS NULL OR kb.tipo = tipo_param)
    AND 1 - (kb.embedding <=> query_embedding) > match_threshold
  ORDER BY kb.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

COMMIT;

-- VERIFICACIÓN DE REGLAS CARGADAS
SELECT count(*) as total_reglas FROM knowledge_base WHERE user_id = '00000000-0000-0000-0000-000000000001';
