-- Migración: Agregar soporte para handoff en conversaciones
-- Archivo: supabase/migrations/009_handoff_support.sql

-- Agregar columnas para handoff en tabla conversaciones
ALTER TABLE conversaciones
ADD COLUMN IF NOT EXISTS ai_paused BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS paused_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS handoff_reason TEXT,
ADD COLUMN IF NOT EXISTS handoff_priority TEXT CHECK (handoff_priority IN ('critical', 'high', 'medium'));

-- Índice para consultas de conversaciones pausadas
CREATE INDEX IF NOT EXISTS idx_conversaciones_ai_paused 
ON conversaciones(ai_paused) 
WHERE ai_paused = TRUE;

-- Comentarios
COMMENT ON COLUMN conversaciones.ai_paused IS 'Indica si la IA está pausada y requiere intervención humana';
COMMENT ON COLUMN conversaciones.paused_at IS 'Timestamp cuando se pausó la IA';
COMMENT ON COLUMN conversaciones.handoff_reason IS 'Razón del handoff (frustración, alto valor, etc)';
COMMENT ON COLUMN conversaciones.handoff_priority IS 'Prioridad del handoff (critical, high, medium)';
