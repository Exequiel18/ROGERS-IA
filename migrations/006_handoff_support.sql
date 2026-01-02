-- Migration 006: Soporte para Handoff Manager
-- Agrega columnas para pausar IA y permitir intervención humana

-- 1. Agregar columnas de handoff a conversaciones
ALTER TABLE conversaciones
ADD COLUMN IF NOT EXISTS ai_paused BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS paused_at TIMESTAMP WITH TIME ZONE;

-- 2. Crear índice para consultas de handoff
CREATE INDEX IF NOT EXISTS idx_conversaciones_ai_paused 
ON conversaciones(ai_paused) 
WHERE ai_paused = TRUE;

-- 3. Agregar columna de sentiment score
ALTER TABLE conversaciones
ADD COLUMN IF NOT EXISTS sentiment_score DECIMAL(3,2);

-- 4. Crear tabla de handoff_events para tracking
CREATE TABLE IF NOT EXISTS handoff_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversacion_id UUID REFERENCES conversaciones(id) ON DELETE CASCADE,
    tipo_handoff VARCHAR(50) NOT NULL, -- 'low_sentiment', 'escalation_keyword', 'missed_messages', 'high_value'
    prioridad VARCHAR(20) NOT NULL, -- 'critical', 'high', 'medium'
    razon TEXT NOT NULL,
    metadata JSONB,
    notificado_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resuelto_at TIMESTAMP WITH TIME ZONE,
    resuelto_por VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Índices para handoff_events
CREATE INDEX IF NOT EXISTS idx_handoff_events_conversacion 
ON handoff_events(conversacion_id);

CREATE INDEX IF NOT EXISTS idx_handoff_events_prioridad 
ON handoff_events(prioridad) 
WHERE resuelto_at IS NULL;

-- 6. Comentarios
COMMENT ON COLUMN conversaciones.ai_paused IS 'Indica si la IA está pausada para esta conversación (handoff activo)';
COMMENT ON COLUMN conversaciones.paused_at IS 'Timestamp de cuándo se pausó la IA';
COMMENT ON COLUMN conversaciones.sentiment_score IS 'Score de sentiment del último mensaje (0-1)';
COMMENT ON TABLE handoff_events IS 'Registro de eventos de handoff humano';
