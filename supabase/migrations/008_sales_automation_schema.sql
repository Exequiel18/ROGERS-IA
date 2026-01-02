-- Migration 008: Sales Automation Schema
-- Creado para soportar la generación y tracking de leads de Instagram

CREATE TABLE IF NOT EXISTS ai_generated_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source VARCHAR(50) NOT NULL DEFAULT 'instagram',
  status VARCHAR(20) DEFAULT 'uncontacted', -- 'uncontacted', 'offered', 'converting', 'closed', 'rejected'
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexar por status y source para búsquedas rápidas
CREATE INDEX idx_ai_leads_status ON ai_generated_leads(status);
CREATE INDEX idx_ai_leads_source ON ai_generated_leads(source);

-- Trigger para updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_ai_generated_leads_updated_at
    BEFORE UPDATE ON ai_generated_leads
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();
