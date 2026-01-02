-- ============================================================
-- RE-ESTANDARIZACIÓN DE handoff_events
-- ============================================================

DROP TABLE IF EXISTS public.handoff_events CASCADE;

CREATE TABLE public.handoff_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id),
    client_id UUID,
    tipo_evento TEXT NOT NULL, -- 'venta', 'handoff', 'error_fiscal'
    monto DECIMAL(12,2),
    moneda TEXT DEFAULT 'ARS',
    comision_mp DECIMAL(12,2),
    monto_neto DECIMAL(12,2),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Índices críticos
CREATE INDEX IF NOT EXISTS idx_handoff_user ON public.handoff_events(user_id);
CREATE INDEX IF NOT EXISTS idx_handoff_tipo ON public.handoff_events(tipo_evento);

COMMENT ON TABLE public.handoff_events IS 'Registro de eventos críticos para auditoría fiscal y handoff humano (ESTANDARIZADO)';
