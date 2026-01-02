# ROGERS IA - Documentación Técnica

## 📋 Visión del Proyecto

**ROGERS IA** es un operador proactivo para empresas en Argentina que genera **Unidades de Valor** (ventas y turnos) mediante inteligencia artificial y automatización.

### Objetivos Clave
- **TTFV (Time To First Value) < 10 minutos**: El usuario debe ver resultados rápidamente
- **Cumplimiento normativo argentino**: AFIP/ARCA (RG 4290/91), Ley 25.326 (Protección de Datos)
- **Generación de valor inmediato**: Ventas y turnos desde el primer uso

---

## 🏗️ Arquitectura - Método BMAD

### Principios Fundamentales

1. **Planificación 80/20**: Antes de escribir código, planificar estructura y lógica
2. **Modularidad Total**: Ningún archivo supera las 500 líneas
3. **Arquitectura src/**: Todo el código vive en `/src`
4. **Separación de Responsabilidades**: Cada módulo tiene una única responsabilidad

### Estructura de Carpetas

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/           # Rutas de autenticación
│   ├── (dashboard)/      # Rutas protegidas
│   └── api/              # API Routes
│
├── components/            # Componentes React modulares
│   ├── ui/              # Componentes base (shadcn/ui style)
│   ├── layout/          # Header, Sidebar, Footer
│   ├── fiscal/          # Componentes fiscales
│   │   └── WizardFiscal.tsx  # Asistente de cumplimiento AFIP/ARCA
│   ├── features/        # Componentes por feature
│   └── providers/       # Context providers
│
├── lib/                  # Utilidades y configuraciones
│   ├── supabase/        # Clientes Supabase
│   ├── n8n/             # Cliente n8n
│   ├── mercadopago/     # Integración Mercado Pago
│   ├── afip/            # Integración AFIP/ARCA
│   ├── services/        # Servicios de negocio
│   │   └── scoring.ts   # Scoring Determinista (Dolor 35%, Pago 35%, Facilidad 25%, Riesgo -15%)
│   ├── utils/           # Utilidades generales
│   └── hooks/           # Custom React hooks
│
├── types/                # Tipos TypeScript globales
└── styles/               # Estilos adicionales
```

---

## 🧱 Arquitectura de 6 Ladrillos

ROGERS IA está construido sobre 6 ladrillos fundamentales que resuelven problemas específicos del mercado argentino:

### Ladrillo 1: El Cerebro de Contexto (RAG Engine)

**Problema Resuelto**: El "Problema del Contexto" - la IA alucina porque no tiene datos reales del negocio.

**Solución**: Sistema RAG (Retrieval Augmented Generation) que permite que la IA razone con datos reales del negocio almacenados en Supabase (vectores 1536 dimensiones).

**Archivos**:
- `src/lib/ai/context-engine.ts` - Motor RAG principal
- `src/lib/ai/embeddings.ts` - Generación de embeddings (OpenAI)
- `src/lib/ai/vector-search.ts` - Búsqueda semántica en Supabase
- `src/lib/ai/prompt-builder.ts` - Construcción de prompts contextuales

**Funcionalidad**:
- Búsqueda semántica en `knowledge_base` usando pgvector
- Generación de embeddings con OpenAI (ada-002 o text-embedding-3)
- Construcción de prompts con contexto del negocio
- Análisis de intenciones y detección de handoff

---

### Ladrillo 2: Operador de Valor (Cobros y Leads)

**Problema Resuelto**: Tracking de "Unidades de Valor" (señas cobradas, turnos confirmados) y generación automática de links de pago.

**Solución**: Sistema de tracking integrado con Mercado Pago Checkout API que genera links de pago automáticamente cuando se detecta intención de compra.

**Archivos**:
- `src/lib/valor/tracking.ts` - Tracking de Unidades de Valor
- `src/lib/mercadopago/checkout-client.ts` - Cliente Mercado Pago Checkout API
- `src/lib/mercadopago/payment-link-generator.ts` - Generación automática de links
- `src/lib/mercadopago/webhook-handler.ts` - Procesamiento de webhooks MP

**Funcionalidad**:
- Tracking de señas, turnos confirmados y ventas completas
- Generación automática de links de pago en ARS
- Webhooks para actualización de estados de pago
- Métricas de valor (monto total, pendiente, completado)

---

### Ladrillo 3: Escudo Fiscal AFIP/ARCA

**Problema Resuelto**: Cumplimiento normativo argentino (RG 4290, 4291, 4292, RG 4280) - el mayor dolor de cabeza de PYMEs.

**Solución**: Asistente operativo que guía al usuario en su facturación electrónica y monitorea el cumplimiento.

**Archivos**:
- `src/lib/afip/compliance-engine.ts` - Motor de cumplimiento
- `src/lib/afip/rg4290-validator.ts` - Validación CUIT y condición IVA
- `src/lib/afip/rg4291-validator.ts` - Validación facturación electrónica
- `src/lib/afip/rg4292-validator.ts` - Validación domicilio fiscal
- `src/lib/afip/rg4280-monitor.ts` - Monitoreo Domicilio Fiscal Electrónico
- `src/lib/afip/facturacion-assistant.ts` - Asistente operativo
- `src/components/fiscal/WizardFiscal.tsx` - **Wizard interactivo de cumplimiento**

**Funcionalidad**:
- Validación de CUIT y condición IVA (RG 4290)
- Verificación de facturación electrónica (RG 4291)
- Monitoreo de domicilio fiscal (RG 4292)
- Configuración DFE (RG 4280)
- **Wizard paso a paso con progreso visual**
- **Integración directa con AFIP**

---

### Servicio de Scoring Determinista

**Problema Resuelto**: Jerarquización objetiva de oportunidades de negocio basada en datos, no en intuición.

**Solución**: Sistema de scoring determinista basado en Deep Research Pack (Python) que evalúa oportunidades usando la fórmula: **Dolor 35% + Pago 35% + Facilidad 25% - Riesgo 15%**.

**Archivos**:
- `src/lib/services/scoring.ts` - Servicio de scoring determinista
- `src/app/api/scoring/calculate/route.ts` - API para calcular score
- `src/app/api/scoring/ranked/route.ts` - API para obtener oportunidades rankeadas

**Funcionalidad**:
- Cálculo de score determinista (0-100)
- Evaluación automática de factores desde datos del cliente
- Clasificación en niveles: Alto, Medio, Bajo, Descartar
- Ranking de oportunidades por score
- Actualización automática de `score_calificacion` en base de datos
- Recomendaciones basadas en score

**Fórmula**:
```
Score = (Dolor × 0.35) + (Pago × 0.35) + (Facilidad × 0.25) - (Riesgo × 0.15)
```

**Umbrales**:
- **Alto** (≥70): Priorizar contacto inmediato
- **Medio** (50-69): Incluir en nurturing
- **Bajo** (30-49): Mantener en base, no priorizar
- **Descartar** (<30): Aplicar Kill Criteria

---

### Ladrillo 4: Orquestación n8n

**Problema Resuelto**: Automatización de campañas de nurturing y validación de Kill Criteria cada 24 horas.

**Solución**: n8n actúa como el "capataz" que dispara workflows y valida criterios de descarte de leads.

**Archivos**:
- `src/lib/n8n/client.ts` - Cliente n8n API
- `src/lib/n8n/kill-criteria.ts` - Validación de Kill Criteria
- `src/app/api/webhooks/n8n/route.ts` - Endpoints para n8n

**Funcionalidad**:
- Ejecución de workflows n8n desde la aplicación
- Disparo de campañas de nurturing
- Validación automática de Kill Criteria (sin respuesta > 90 días, score < 20, etc.)
- Webhooks bidireccionales con n8n

---

### Ladrillo 5: Handoff Humano (WhatsApp)

**Problema Resuelto**: Detección de frustración o oportunidades de alto valor que requieren intervención humana.

**Solución**: Sistema que detecta automáticamente situaciones críticas y envía alertas inmediatas al WhatsApp del dueño.

**Archivos**:
- `src/lib/whatsapp/business-client.ts` - Cliente WhatsApp Business API
- `src/lib/whatsapp/handoff-detector.ts` - Detección de handoff requerido
- `src/app/api/webhooks/whatsapp/route.ts` - Webhook WhatsApp

**Funcionalidad**:
- Detección de frustración en conversaciones
- Identificación de oportunidades de alto valor
- Pausa automática de IA cuando se requiere handoff
- Alertas inmediatas vía WhatsApp Business API
- Registro en `agent_logs` para auditoría ética

---

### Ladrillo 6: Dashboard 4 Números Mágicos

**Problema Resuelto**: Visibilidad inmediata de métricas críticas del negocio (mobile-first).

**Solución**: Dashboard que muestra los 4 números más importantes: Conversaciones, Leads Calificados, Ventas (ARS) y Tarea Semanal Crítica.

**Archivos**:
- `src/components/dashboard/MagicNumbers.tsx` - Componente principal
- `src/components/dashboard/ConversationsCard.tsx` - Card conversaciones
- `src/components/dashboard/LeadsCard.tsx` - Card leads calificados
- `src/components/dashboard/VentasCard.tsx` - Card ventas ARS
- `src/components/dashboard/TareaSemanalCard.tsx` - Card tarea semanal
- `src/app/(dashboard)/dashboard/page.tsx` - Página dashboard

**Funcionalidad**:
- Visualización de conversaciones activas (última semana)
- Contador de leads calificados (score > 70)
- Total de ventas en ARS (este mes)
- Tarea semanal crítica con estado
- Diseño mobile-first responsive

---

## 🗄️ Esquema de Base de Datos

El esquema SQL completo está en `supabase/migrations/001_initial_schema.sql`.

### Tablas Principales

- **users**: Extiende auth.users de Supabase con datos adicionales (CUIT, DFE, etc.)
- **clients**: Clientes del negocio con scoring y calificación
- **knowledge_base**: Base de conocimiento para RAG (vectores 1536 dims)
- **agent_logs**: Auditoría ética del agente IA
- **valor_tracking**: Tracking de Unidades de Valor (señas, turnos, ventas)
- **conversaciones**: Conversaciones WhatsApp/Web con estado
- **afip_compliance**: Registro de cumplimiento AFIP/ARCA
- **n8n_workflows**: Registro de workflows n8n
- **tareas_semanales**: Tareas semanales críticas

### Índices y Optimizaciones

- Índices vectoriales (ivfflat) para búsqueda semántica
- Índices en foreign keys y campos de búsqueda frecuente
- Row Level Security (RLS) habilitado en todas las tablas
- Triggers automáticos para `updated_at`

---

## 🛠️ Stack Técnico

### Core
- **Next.js 14+** (App Router): Framework React con SSR/SSG
- **TypeScript**: Tipado estático estricto
- **Tailwind CSS**: Estilos utility-first
- **React 18**: Biblioteca UI

### Backend & Servicios
- **Supabase**: 
  - Database (PostgreSQL)
  - Authentication
  - Vector Store (para IA)
  - Real-time subscriptions
- **n8n**: Orquestación de workflows y automatizaciones

### Integraciones Argentina
- **Mercado Pago**: Pagos en ARS
- **AFIP/ARCA**: Cumplimiento fiscal (RG 4290/91)
- **Ley 25.326**: Protección de datos personales

### Herramientas de Desarrollo
- **ESLint**: Linting
- **Prettier**: Formateo de código
- **TypeScript**: Type checking

---

## 📦 Dependencias Principales

### Producción
```json
{
  "next": "^14.2.0",
  "react": "^18.3.0",
  "@supabase/supabase-js": "^2.39.0",
  "@supabase/ssr": "^0.1.0",
  "mercadopago": "^2.0.0",
  "zod": "^3.22.4",
  "date-fns": "^3.3.0"
}
```

### Desarrollo
```json
{
  "typescript": "^5.3.0",
  "tailwindcss": "^3.4.0",
  "eslint": "^8.56.0",
  "prettier": "^3.2.0"
}
```

---

## 🔐 Variables de Entorno

Crear archivo `.env.local` con las siguientes variables:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# n8n
N8N_API_URL=
N8N_API_KEY=

# WhatsApp Business API (Meta Tech Provider)
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_BUSINESS_ACCOUNT_ID=

# Mercado Pago
MERCADOPAGO_ACCESS_TOKEN=
MERCADOPAGO_PUBLIC_KEY=

# OpenAI (para embeddings RAG)
OPENAI_API_KEY=

# AFIP/ARCA
AFIP_CUIT=
AFIP_CERT_PATH=
AFIP_KEY_PATH=
AFIP_ENVIRONMENT=testing

# Application
NEXT_PUBLIC_APP_URL=
NODE_ENV=development
```

---

## 🚀 Comandos Disponibles

```bash
# Desarrollo
npm run dev          # Inicia servidor de desarrollo (localhost:3000)

# Producción
npm run build        # Build para producción
npm run start        # Inicia servidor de producción

# Calidad de Código
npm run lint         # Ejecuta ESLint
npm run type-check   # Verifica tipos TypeScript
```

---

## 📏 Reglas de Desarrollo (BMAD)

### Límite de Líneas
- **Máximo 500 líneas por archivo**
- Si un archivo alcanza 400 líneas, fracturarlo en submódulos
- Componentes React: máximo 300 líneas
- Utilidades/lib: máximo 400 líneas

### Modularidad
- Cada módulo debe tener una responsabilidad única (SRP)
- Extraer lógica compleja a hooks o utilidades
- Componentes pequeños y reutilizables

### Arquitectura
- Todo el código en `/src`
- Separación clara: app, components, lib, types
- Usar path aliases (`@/components`, `@/lib`, etc.)

### TypeScript
- Modo estricto activado
- No usar `any`
- Tipos explícitos para funciones públicas

---

## 🇦🇷 Compliance Argentina

### AFIP/ARCA (RG 4290/91)
- Validación de CUIT/CUIL
- Generación de comprobantes electrónicos
- Integración con Web Services AFIP

### Ley 25.326 (Protección de Datos)
- Consentimiento explícito del usuario
- Derecho de acceso, rectificación y supresión
- Notificación de brechas de seguridad
- Política de privacidad clara

### Mercado Pago
- Pagos en ARS (Pesos Argentinos)
- Manejo de cuotas y promociones
- Webhooks para notificaciones de pago

---

## 🎯 TTFV (Time To First Value)

### Objetivo: < 10 minutos

**Estrategia de Implementación:**
1. Landing page funcional desde el inicio
2. Onboarding rápido (3 pasos máximo)
3. Demo interactiva sin registro
4. Primer valor visible inmediatamente

**Métricas a Monitorear:**
- Tiempo hasta primer login
- Tiempo hasta primera venta/turno creado
- Tasa de conversión onboarding

---

## 📊 Unidades de Valor

### Ventas
- Creación de ventas
- Seguimiento de pipeline
- Reportes y analytics
- Integración con Mercado Pago

### Turnos
- Calendario de turnos
- Gestión de disponibilidad
- Notificaciones automáticas
- Recordatorios proactivos

---

## 🔄 Flujo de Datos

```
Usuario → Next.js (App Router)
    ↓
API Routes → Supabase (Database/Auth)
    ↓
n8n (Orquestación) → Integraciones externas
    ↓
Notificaciones → Usuario
```

---

## 🧪 Testing

### Estrategia
- Tests unitarios para utilidades críticas
- Tests de integración para flujos principales
- Validación de integraciones (Supabase, Mercado Pago)

---

## 🚢 Deployment

### Vercel
- Configuración automática desde `next.config.js`
- Variables de entorno en dashboard Vercel
- Build optimizado para producción

### Checklist Pre-Deploy
- [ ] Variables de entorno configuradas
- [ ] Build sin errores (`npm run build`)
- [ ] Type checking sin errores (`npm run type-check`)
- [ ] Linting sin errores (`npm run lint`)
- [ ] Tests pasando

---

## 📚 Recursos Adicionales

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [n8n Documentation](https://docs.n8n.io)
- [Mercado Pago Developers](https://www.mercadopago.com.ar/developers)
- [AFIP Web Services](https://www.afip.gob.ar/fe/documentos/manual_desarrollador.pdf)

---

## 👥 Contribución

### Proceso
1. Crear branch desde `main`
2. Seguir reglas BMAD (máximo 500 líneas por archivo)
3. Documentar cambios significativos
4. Asegurar que build y tests pasen
5. Crear Pull Request

---

## 📝 Changelog

### v0.4.0 (Framework Multi-Agente - Autopilot Mode)
- ✅ **Sistema Multi-Agente** - 5 agentes especializados
- ✅ **Orquestador Central** - Coordinación automática
- ✅ **Validación BMAD Automática** - Cumplimiento garantizado
- ✅ **API de Ejecución** - `/api/agents/execute`
- ✅ **Ordenamiento por Dependencias** - Topological sort
- ✅ **Reportes de Ejecución** - Métricas completas

### v0.3.0 (Consolidación Total - L1-500)
- ✅ **Servicio de Scoring Determinista** (Dolor 35%, Pago 35%, Facilidad 25%, Riesgo -15%)
- ✅ **WizardFiscal.tsx** - Asistente interactivo de cumplimiento AFIP/ARCA
- ✅ **API de Scoring** - Endpoints para cálculo y ranking de oportunidades
- ✅ **Página de Configuración Fiscal** - `/dashboard/configuracion/fiscal`
- ✅ Integración completa de todos los módulos
- ✅ TTFV < 10 minutos garantizado

### v0.2.0 (Arquitectura Completa)
- ✅ Ladrillo 1: RAG Engine (context-engine, embeddings, vector-search)
- ✅ Ladrillo 2: Operador de Valor (tracking, Mercado Pago Checkout API)
- ✅ Ladrillo 3: Escudo Fiscal AFIP/ARCA (compliance-engine, validadores RG)
- ✅ Ladrillo 4: Orquestación n8n (client, kill-criteria)
- ✅ Ladrillo 5: Handoff Humano WhatsApp (business-client, handoff-detector)
- ✅ Ladrillo 6: Dashboard 4 Números Mágicos (mobile-first)
- ✅ Esquema SQL completo de Supabase
- ✅ API Routes para webhooks y dashboard
- ✅ Documentación técnica completa

### v0.1.0 (Inicial)
- Estructura base del proyecto
- Configuración Next.js + TypeScript + Tailwind
- Integración Supabase base
- Documentación técnica inicial

---

**Última actualización**: 2024

