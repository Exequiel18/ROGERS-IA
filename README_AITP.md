# 🏗️ ROGERS IA - Plan Maestro AITP
## Senior AI Transformation Partner - Método BMAD

> **"No construimos herramientas. Construimos operadores proactivos que generan Unidades de Valor."**

---

## 🎯 VISIÓN DEL PRODUCTO (2026)

### El Problema del SaaS Sprawl

Las PYMEs argentinas están ahogadas en **herramientas desconectadas**:
- WhatsApp para atención (sin contexto)
- Excel para seguimiento (manual, propenso a errores)
- Mercado Pago para cobros (sin automatización)
- AFIP para facturación (laberinto normativo)
- Calendarios para turnos (sin integración)

**Resultado**: El dueño trabaja 16 horas al día siendo un "operador manual" en lugar de un estratega.

### La Solución: Operador Agéntico Unificado

**ROGERS IA** no es una app pasiva. Es un **operador proactivo** que:

1. **Atiende WhatsApp 24/7** con contexto real del negocio (RAG Engine)
2. **Genera links de pago automáticamente** cuando detecta intención de compra
3. **Monitorea cumplimiento fiscal** (RG 4290/91/92) y alerta proactivamente
4. **Prioriza leads** usando scoring determinista (no intuición)
5. **Descarta leads muertos** automáticamente (Kill Criteria)

**Resultado**: El dueño ve **Unidades de Valor** (señas cobradas, turnos confirmados) en lugar de métricas vacías.

---

## 📊 MÉTRICAS NORTH STAR

### Las 4 Números Mágicos (Dashboard Principal)

Estas son las **únicas métricas** que importan. Todo lo demás es ruido.

#### 1. Conversaciones Activas (Última Semana)
- **Qué mide**: Engagement real con clientes
- **Por qué importa**: Sin conversaciones, no hay ventas
- **Meta**: > 50 conversaciones/semana

#### 2. Leads Calificados (Score ≥ 70)
- **Qué mide**: Oportunidades con presupuesto real
- **Por qué importa**: Prioriza esfuerzos en leads que realmente pueden comprar
- **Meta**: > 20 leads calificados/mes

#### 3. Ventas en ARS (Este Mes)
- **Qué mide**: Dinero real en la cuenta
- **Por qué importa**: El éxito no es "200 OK", es dinero en Mercado Pago
- **Meta**: > $500,000 ARS/mes

#### 4. Tarea Semanal Crítica
- **Qué mide**: Acción más importante esta semana
- **Por qué importa**: Enfoca al dueño en lo que realmente mueve la aguja
- **Meta**: 100% completada cada semana

### TTFV (Time To First Value) < 10 Minutos

**Objetivo**: El cliente debe ver valor tangible en menos de 10 minutos desde el primer login.

**Estrategia**:
1. Onboarding rápido (3 pasos máximo)
2. Knowledge base inicial cargada automáticamente
3. Dashboard operativo inmediatamente
4. Primer link de pago generado en minutos

**Por qué importa**: Si el cliente no ve valor rápido, abandona. El 80% de proyectos IA fallan por falta de adopción.

---

## 🧱 MÉTODO BMAD (Best-practice Modular App Development)

### REGLAS DE ORO (ESTRICTAS)

#### 1. Modularidad Total
- **Ningún archivo supera las 500 líneas de código**
- Si un archivo alcanza 400 líneas, **fracturarlo inmediatamente** en submódulos
- Componentes React: máximo 300 líneas
- Utilidades/lib: máximo 400 líneas
- Types: máximo 200 líneas por archivo

**Por qué**: Código modular es más fácil de mantener, testear y escalar.

#### 2. Planificación 80/20
- **Antes de generar código, presentar un Plan de Archivos detallado**
- No escribir nada sin aprobación del mapa
- Documentar decisiones arquitectónicas
- Mantener README_TECNICO.md actualizado

**Por qué**: 20 minutos de planificación ahorran 2 horas de refactoring.

#### 3. Arquitectura src/
- **Todo el código vive dentro de `/src`**
- Estructura estándar: `app/`, `components/`, `lib/`, `types/`
- NUNCA crear archivos en la raíz excepto configuraciones
- Usar path aliases (`@/components`, `@/lib`, etc.)

**Por qué**: Estructura clara facilita navegación y mantenimiento.

#### 4. Separación de Responsabilidades (SRP)
- Cada módulo tiene **una única responsabilidad**
- Extraer lógica compleja a hooks o utilidades
- Componentes pequeños y reutilizables

**Por qué**: Código con responsabilidades claras es más fácil de entender y modificar.

---

## 🎯 FILOSOFÍA AITP (AI Transformation Partner)

### No Vendemos Licencias, Vendemos Resultados

**ROGERS IA** es un **Socio de Transformación**, no una herramienta:

1. **Cobro por Unidad de Valor**: Se cobra por señas cobradas, no por usuarios
2. **Operador Proactivo**: El sistema actúa, no solo responde
3. **Cierra la Brecha de Implementación**: 80% de proyectos IA fallan por falta de adopción. ROGERS IA asegura adopción.
4. **Métricas Accionables**: 4 Números Mágicos, no dashboards llenos de ruido

### El Problema del Contexto (Resuelto por RAG Engine)

**Problema**: La IA alucina porque no tiene datos reales del negocio.

**Solución**: Sistema RAG (Retrieval Augmented Generation) que permite que la IA razone con:
- Datos reales del negocio (knowledge_base)
- Historial de conversaciones (agent_logs)
- Información de clientes (clients)
- Contexto fiscal (afip_compliance)

**Resultado**: El agente responde como un empleado que conoce el negocio, no como un "MBA de Harvard con los ojos vendados".

---

## 🛠️ STACK TÉCNICO

### Core
- **Next.js 14+** (App Router): Framework full-stack con SSR/SSG
- **TypeScript**: Tipado estático estricto (no `any`)
- **Tailwind CSS**: Estilos utility-first
- **React 18**: Biblioteca UI

### Backend & Servicios
- **Supabase**:
  - Database (PostgreSQL con pgvector)
  - Authentication
  - Vector Store (1536 dimensiones para RAG)
  - Real-time subscriptions
- **n8n**: Orquestación de workflows y automatizaciones (El Capataz)

### Integraciones Argentina
- **Mercado Pago**: Pagos en ARS con webhooks
- **WhatsApp Business API**: Atención 24/7
- **AFIP/ARCA**: Cumplimiento fiscal (RG 4290/91/92, RG 4280)
- **Ley 25.326**: Protección de datos personales

---

## 🧠 EL CEREBRO DE CONTEXTO (RAG Engine)

### Problema Resuelto

El "Problema del Contexto": La IA alucina porque no tiene datos reales del negocio.

### Solución

Sistema RAG que permite que la IA razone con datos reales almacenados en Supabase (vectores 1536 dimensiones).

### Arquitectura del RAG Engine

```
src/lib/ai/
├── context-engine.ts      # Motor RAG principal (orquestador)
├── embeddings.ts          # Generación de embeddings (OpenAI)
├── vector-search.ts       # Búsqueda semántica en Supabase
└── prompt-builder.ts      # Construcción de prompts contextuales
```

**Flujo de Datos**:
```
Usuario pregunta → Embedding generado → Búsqueda vectorial → 
Contexto relevante → Prompt construido → Respuesta con contexto
```

### Funcionalidad

1. **Búsqueda Semántica**: Busca en `knowledge_base` usando pgvector
2. **Generación de Embeddings**: Usa OpenAI (ada-002 o text-embedding-3)
3. **Construcción de Prompts**: Incluye contexto del negocio en cada respuesta
4. **Análisis de Intenciones**: Detecta intención de compra, frustración, etc.
5. **Detección de Handoff**: Identifica cuándo se requiere intervención humana

---

## 📈 UNIDADES DE VALOR

### Qué Cuenta como Éxito

1. **Señas Cobradas**: Dinero real en cuenta de Mercado Pago (ARS)
2. **Turnos Confirmados**: Compromisos reales con clientes
3. **Leads Calificados**: Oportunidades con score ≥ 70

**Todo lo demás es ruido.**

### Scoring Determinista

**Fórmula**:
```
Score = (Dolor × 35%) + (Pago × 35%) + (Facilidad × 25%) - (Riesgo × 15%)
```

**Umbrales**:
- **≥70**: Priorizar contacto inmediato
- **50-69**: Incluir en nurturing
- **30-49**: Mantener en base, no priorizar
- **<30**: Descartar (Kill Criteria)

---

## 🇦🇷 COMPLIANCE ARGENTINA

### AFIP/ARCA (RG 4290/91/92, RG 4280)

- Validación de CUIT/CUIL
- Generación de comprobantes electrónicos
- Integración con Web Services AFIP
- Monitoreo de Domicilio Fiscal Electrónico (DFE)
- Alertas proactivas por WhatsApp

### Ley 25.326 (Protección de Datos)

- Consentimiento explícito del usuario
- Derecho de acceso, rectificación y supresión
- Notificación de brechas de seguridad
- Política de privacidad clara
- Row Level Security (RLS) en Supabase

---

## 🚀 PRÓXIMOS PASOS

### Ladrillo 1: ✅ Cimientos (Este Documento)
- Estructura de carpetas en `/src`
- README_AITP.md (este documento)
- Esquema del RAG Engine

### Ladrillo 2: El Cerebro de Datos
- Configuración de Supabase
- Motor RAG operativo
- Knowledge base inicial

### Ladrillo 3: El Operador Agéntico
- Integración WhatsApp Business API
- Orquestación n8n
- Detección de intención de compra

### Ladrillo 4: La Mina de Oro
- Integración Mercado Pago
- Generación automática de links
- Tracking de Unidades de Valor

### Ladrillo 5: El Escudo Fiscal
- Wizard AFIP/ARCA
- Monitoreo DFE
- Dashboard 4 Números Mágicos

---

## 📚 RECURSOS

- **README_TECNICO.md**: Documentación técnica completa
- **docs/DEEP_RESEARCH_PACK.md**: Contexto de negocio para RAG
- **docs/CONFIGURACION_N8N.md**: Configuración de n8n
- **ACTIVACION_AGENTES.md**: Cómo activar los agentes

---

**Generado por**: Senior AI Transformation Partner (AITP)  
**Método**: BMAD (Best-practice Modular App Development)  
**Fecha**: 2024  
**Versión**: 1.0

---

## ✅ CHECKLIST LADRILLO 1

- [x] Estructura de carpetas en `/src` verificada
- [x] README_AITP.md creado
- [x] Esquema del RAG Engine documentado
- [ ] Aprobación del Plan Maestro

**¿Estás listo para el Ladrillo 2, Partner?** 🚀













