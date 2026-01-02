-- ============================================
-- ROGERS IA - Esquema de Base de Datos
-- Supabase PostgreSQL
-- ============================================

-- Extensión para vectores (pgvector)
CREATE EXTENSION IF NOT EXISTS vector;

-- ============================================
-- TABLA: users (extiende auth.users de Supabase)
-- ============================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  nombre TEXT,
  apellido TEXT,
  cuit TEXT,
  telefono TEXT,
  whatsapp TEXT,
  empresa_nombre TEXT,
  domicilio_fiscal TEXT,
  domicilio_fiscal_electronico TEXT, -- RG 4280
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TABLA: clients (Clientes del negocio)
-- ============================================
CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  apellido TEXT,
  email TEXT,
  telefono TEXT NOT NULL,
  whatsapp TEXT,
  cuit_cuil TEXT,
  direccion TEXT,
  ciudad TEXT DEFAULT 'Buenos Aires',
  provincia TEXT DEFAULT 'Buenos Aires',
  pais TEXT DEFAULT 'Argentina',
  notas TEXT,
  estado TEXT DEFAULT 'activo' CHECK (estado IN ('activo', 'inactivo', 'bloqueado')),
  fuente_lead TEXT, -- 'whatsapp', 'web', 'referido', etc.
  score_calificacion INTEGER DEFAULT 0 CHECK (score_calificacion >= 0 AND score_calificacion <= 100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_clients_user_id ON public.clients(user_id);
CREATE INDEX idx_clients_telefono ON public.clients(telefono);
CREATE INDEX idx_clients_estado ON public.clients(estado);
CREATE INDEX idx_clients_score ON public.clients(score_calificacion DESC);

-- ============================================
-- TABLA: knowledge_base (Base de Conocimiento para RAG)
-- Vectores 1536 dimensiones (OpenAI ada-002 o similar)
-- ============================================
CREATE TABLE IF NOT EXISTS public.knowledge_base (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  contenido TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  embedding vector(1536), -- Vector embedding 1536 dimensiones
  tipo TEXT NOT NULL CHECK (tipo IN ('producto', 'servicio', 'proceso', 'pregunta_frecuente', 'politica', 'compliance')),
  categoria TEXT,
  tags TEXT[],
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índice para búsqueda vectorial
CREATE INDEX idx_knowledge_base_embedding ON public.knowledge_base 
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

CREATE INDEX idx_knowledge_base_user_id ON public.knowledge_base(user_id);
CREATE INDEX idx_knowledge_base_tipo ON public.knowledge_base(tipo);
CREATE INDEX idx_knowledge_base_activo ON public.knowledge_base(activo);

-- ============================================
-- TABLA: agent_logs (Auditoría Ética del Agente IA)
-- ============================================
CREATE TABLE IF NOT EXISTS public.agent_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  conversacion_id TEXT,
  tipo_evento TEXT NOT NULL CHECK (tipo_evento IN ('mensaje', 'intencion_deteccion', 'handoff_humano', 'pago_generado', 'turno_confirmado', 'error', 'compliance_check')),
  mensaje_usuario TEXT,
  respuesta_agente TEXT,
  contexto_usado JSONB, -- IDs de knowledge_base usados
  intencion_detectada TEXT,
  confianza_score DECIMAL(3,2) CHECK (confianza_score >= 0 AND confianza_score <= 1),
  requiere_handoff BOOLEAN DEFAULT false,
  razon_handoff TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_agent_logs_user_id ON public.agent_logs(user_id);
CREATE INDEX idx_agent_logs_client_id ON public.agent_logs(client_id);
CREATE INDEX idx_agent_logs_conversacion_id ON public.agent_logs(conversacion_id);
CREATE INDEX idx_agent_logs_tipo_evento ON public.agent_logs(tipo_evento);
CREATE INDEX idx_agent_logs_created_at ON public.agent_logs(created_at DESC);

-- ============================================
-- TABLA: valor_tracking (Unidades de Valor)
-- ============================================
CREATE TABLE IF NOT EXISTS public.valor_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('seña', 'turno_confirmado', 'venta_completa')),
  monto DECIMAL(12,2) DEFAULT 0,
  moneda TEXT DEFAULT 'ARS',
  estado TEXT DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmado', 'completado', 'cancelado', 'reembolsado')),
  metodo_pago TEXT,
  mercado_pago_preference_id TEXT,
  mercado_pago_payment_id TEXT,
  link_pago TEXT,
  fecha_turno TIMESTAMPTZ,
  notas TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_valor_tracking_user_id ON public.valor_tracking(user_id);
CREATE INDEX idx_valor_tracking_client_id ON public.valor_tracking(client_id);
CREATE INDEX idx_valor_tracking_tipo ON public.valor_tracking(tipo);
CREATE INDEX idx_valor_tracking_estado ON public.valor_tracking(estado);
CREATE INDEX idx_valor_tracking_created_at ON public.valor_tracking(created_at DESC);

-- ============================================
-- TABLA: conversaciones (Conversaciones WhatsApp/Web)
-- ============================================
CREATE TABLE IF NOT EXISTS public.conversaciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  canal TEXT NOT NULL CHECK (canal IN ('whatsapp', 'web', 'telefono')),
  estado TEXT DEFAULT 'activa' CHECK (estado IN ('activa', 'pausada', 'cerrada', 'escalada')),
  ultimo_mensaje_at TIMESTAMPTZ,
  mensajes_count INTEGER DEFAULT 0,
  lead_calificado BOOLEAN DEFAULT false,
  score_lead INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_conversaciones_user_id ON public.conversaciones(user_id);
CREATE INDEX idx_conversaciones_client_id ON public.conversaciones(client_id);
CREATE INDEX idx_conversaciones_estado ON public.conversaciones(estado);
CREATE INDEX idx_conversaciones_lead_calificado ON public.conversaciones(lead_calificado);

-- ============================================
-- TABLA: afip_compliance (Registro de Cumplimiento AFIP)
-- ============================================
CREATE TABLE IF NOT EXISTS public.afip_compliance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  tipo_validacion TEXT NOT NULL CHECK (tipo_validacion IN ('RG_4290', 'RG_4291', 'RG_4292', 'RG_4280', 'domicilio_fiscal')),
  estado TEXT NOT NULL CHECK (estado IN ('pendiente', 'validado', 'error', 'requiere_accion')),
  resultado JSONB,
  fecha_validacion TIMESTAMPTZ,
  proxima_revision TIMESTAMPTZ,
  notas TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_afip_compliance_user_id ON public.afip_compliance(user_id);
CREATE INDEX idx_afip_compliance_tipo_validacion ON public.afip_compliance(tipo_validacion);
CREATE INDEX idx_afip_compliance_estado ON public.afip_compliance(estado);

-- ============================================
-- TABLA: n8n_workflows (Registro de Workflows n8n)
-- ============================================
CREATE TABLE IF NOT EXISTS public.n8n_workflows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  workflow_id TEXT NOT NULL,
  nombre TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('nurturing', 'kill_criteria', 'notificacion', 'integracion')),
  activo BOOLEAN DEFAULT true,
  ultima_ejecucion TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_n8n_workflows_user_id ON public.n8n_workflows(user_id);
CREATE INDEX idx_n8n_workflows_tipo ON public.n8n_workflows(tipo);
CREATE INDEX idx_n8n_workflows_activo ON public.n8n_workflows(activo);

-- ============================================
-- TABLA: tareas_semanales (Tareas Semanales Críticas)
-- ============================================
CREATE TABLE IF NOT EXISTS public.tareas_semanales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  semana TEXT NOT NULL, -- Formato: '2024-W15'
  tarea_critica TEXT NOT NULL,
  estado TEXT DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'en_progreso', 'completada', 'cancelada')),
  fecha_limite TIMESTAMPTZ,
  completada_at TIMESTAMPTZ,
  notas TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, semana)
);

CREATE INDEX idx_tareas_semanales_user_id ON public.tareas_semanales(user_id);
CREATE INDEX idx_tareas_semanales_semana ON public.tareas_semanales(semana);
CREATE INDEX idx_tareas_semanales_estado ON public.tareas_semanales(estado);

-- ============================================
-- FUNCIONES: Triggers para updated_at
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON public.clients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_knowledge_base_updated_at BEFORE UPDATE ON public.knowledge_base
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_valor_tracking_updated_at BEFORE UPDATE ON public.valor_tracking
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_conversaciones_updated_at BEFORE UPDATE ON public.conversaciones
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_afip_compliance_updated_at BEFORE UPDATE ON public.afip_compliance
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_n8n_workflows_updated_at BEFORE UPDATE ON public.n8n_workflows
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tareas_semanales_updated_at BEFORE UPDATE ON public.tareas_semanales
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_base ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.valor_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.afip_compliance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.n8n_workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tareas_semanales ENABLE ROW LEVEL SECURITY;

-- Políticas RLS: Usuarios solo pueden acceder a sus propios datos
CREATE POLICY "Users can view own data" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own data" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can manage own clients" ON public.clients
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own knowledge base" ON public.knowledge_base
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own agent logs" ON public.agent_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own valor tracking" ON public.valor_tracking
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own conversaciones" ON public.conversaciones
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own AFIP compliance" ON public.afip_compliance
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own n8n workflows" ON public.n8n_workflows
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own tareas semanales" ON public.tareas_semanales
  FOR ALL USING (auth.uid() = user_id);














