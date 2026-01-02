# Entorno de Operador - ROGERS IA
## Configuración 95/5 Logic (Liam Ottley Method)

> **"El 95% del trabajo lo hace la IA. El 5% es configurar el entorno para que tenga acceso total al contexto."**

Este documento explica cómo configurar el entorno para que la IA pueda operar de forma autónoma y construir ROGERS IA de principio a fin.

---

## 🎯 Filosofía 95/5

### El 5% (Tu Trabajo)
1. **Alimentar el Cerebro**: Deep Research Pack en `docs/DEEP_RESEARCH_PACK.md`
2. **Configurar Integraciones**: Supabase, n8n, Mercado Pago, WhatsApp
3. **Definir Unidades de Valor**: Qué cuenta como éxito (señas, turnos)
4. **Validar Cumplimiento**: Asegurar que AFIP/ARCA esté correcto

### El 95% (IA Hace Esto)
- Generación de código
- Implementación de features
- Resolución de bugs
- Optimizaciones
- Testing
- Documentación

---

## 🧠 Configuración del Cerebro (RAG)

### 1. Knowledge Base en Supabase

El RAG Engine necesita contexto del negocio. Carga estos datos iniciales:

```sql
-- Ejemplo: Cargar conocimiento base
INSERT INTO knowledge_base (user_id, contenido, tipo, embedding, activo)
VALUES 
  (
    'user-uuid',
    'ROGERS IA es un operador proactivo que genera Unidades de Valor (señas cobradas y turnos confirmados) para empresas en Argentina.',
    'proceso',
    -- embedding generado con OpenAI
    NULL, -- Se genera automáticamente
    true
  );
```

### 2. Deep Research Pack

El archivo `docs/DEEP_RESEARCH_PACK.md` contiene:
- Contexto de mercado argentino
- Scoring determinista (fórmula)
- Blindaje fiscal (RG 4290-4292)
- Flujos de valor
- Insights de negocio

**La IA debe leer este archivo antes de construir cualquier feature.**

### 3. Contexto Unificado

El sistema usa:
- **Knowledge Base**: Datos del negocio específico
- **Deep Research Pack**: Conocimiento general de Argentina
- **Agent Logs**: Historial de conversaciones
- **Client Data**: Información de clientes

---

## 🛠️ Stack de Herramientas

### Vibe Coding (Prototipado Rápido)
- **Bolt.new** o **Lovable**: Para prototipos iniciales
- **Cursor + Claude 3.7**: Para lógica compleja
- **Repositorio conectado**: Todo en GitHub

### Infraestructura
- **Vercel**: Hosting y deployment automático
- **Supabase**: Database, Auth, Vector Store
- **n8n**: Orquestación y automatización
- **Mercado Pago**: Pagos en ARS
- **WhatsApp Business API**: Comunicación (Meta Tech Provider)

---

## 📋 Checklist de Configuración

### Fase 1: Base de Datos
- [ ] Ejecutar `supabase/migrations/001_initial_schema.sql`
- [ ] Crear función RPC `match_knowledge_base` (ver `src/lib/ai/vector-search.ts`)
- [ ] Habilitar extensión `pgvector`
- [ ] Configurar RLS policies

### Fase 2: Variables de Entorno
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# OpenAI (para embeddings)
OPENAI_API_KEY=

# Mercado Pago
MERCADOPAGO_ACCESS_TOKEN=
MERCADOPAGO_PUBLIC_KEY=

# WhatsApp Business API
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_BUSINESS_ACCOUNT_ID=

# n8n
N8N_API_URL=
N8N_API_KEY=
```

### Fase 3: Knowledge Base Inicial
- [ ] Cargar productos/servicios del negocio
- [ ] Cargar preguntas frecuentes
- [ ] Cargar procesos del negocio
- [ ] Cargar políticas de compliance

### Fase 4: Integraciones
- [ ] Configurar n8n workflows
- [ ] Conectar WhatsApp Business API
- [ ] Probar Mercado Pago Checkout API
- [ ] Configurar webhooks

---

## 🚀 Flujo de Bienvenida (TTFV < 10 min)

### Paso 1: Registro (2 min)
```
Usuario → Email + Contraseña → Supabase Auth
```

### Paso 2: Onboarding (3 min)
```
Usuario completa:
- Nombre empresa
- CUIT
- WhatsApp del dueño
- Domicilio fiscal
```

### Paso 3: Primer Valor (5 min)
```
1. Dashboard muestra 4 Números Mágicos (inmediato)
2. Wizard Fiscal guía cumplimiento (2 min)
3. Calcula primer score de oportunidad (1 min)
4. Genera link de pago de prueba (2 min)
```

**Total: 10 minutos máximo**

---

## 🤖 Prompt para Cursor (Composer)

Copia esto en Cursor (Ctrl+I) para que la IA asuma el rol de AITP:

```
Actúa como un AI Transformation Partner (AITP) senior siguiendo el método BMAD.

Tu misión es construir ROGERS IA de principio a fin en Vercel.

REGLAS DE EJECUCIÓN (MODO 95/5):
1. Módulo Operador: No diseñes una app pasiva; diseña un operador proactivo que genere 'Unidades de Valor' (señas cobradas o leads calificados).
2. Arquitectura Modular: Dividí el proyecto en archivos de menos de 500 líneas. Si un archivo crece, fracturalo.
3. Conexión Total: Usá Supabase para la base de datos y n8n como el 'capataz' que mueva los hilos entre WhatsApp API y Mercado Pago.
4. Blindaje Argentino: Implementá el Wizard ARCA/AFIP basado en las RG 4290-4292. El sistema debe asegurar que el cliente esté tranquilo fiscalmente.

CONTEXTO CRÍTICO:
- Lee docs/DEEP_RESEARCH_PACK.md antes de construir cualquier feature
- Entiende que esto es para Argentina, no software genérico
- Las Unidades de Valor son: señas cobradas y turnos confirmados
- El scoring es: Dolor 35% + Pago 35% + Facilidad 25% - Riesgo 15%

ENTREGABLE INICIAL: 
Crea el esquema SQL en Supabase, la estructura en /src y el flujo de bienvenida que garantice un TTFV (Time To First Value) < 10 minutos.
```

---

## 📊 Métricas del Entorno

### Indicadores de que el Entorno está Bien Configurado:

1. **IA puede construir features sin preguntar contexto**
2. **RAG Engine encuentra información relevante**
3. **Scoring funciona correctamente**
4. **TTFV < 10 minutos en pruebas**
5. **Todas las integraciones funcionan**

---

## 🔄 Mantenimiento del Entorno

### Semanal:
- [ ] Actualizar Deep Research Pack con nuevos insights
- [ ] Revisar logs de agent_logs para mejorar prompts
- [ ] Validar que scoring esté funcionando correctamente

### Mensual:
- [ ] Actualizar knowledge_base con nuevos productos/servicios
- [ ] Revisar y optimizar workflows de n8n
- [ ] Validar cumplimiento fiscal (RG 4290-4292)

---

## 🎯 Próximos Pasos

1. **Configurar Supabase**: Ejecutar migraciones
2. **Cargar Knowledge Base**: Datos iniciales del negocio
3. **Configurar Integraciones**: n8n, WhatsApp, Mercado Pago
4. **Probar TTFV**: Asegurar < 10 minutos
5. **Entrenar IA**: Usar prompt en Cursor

---

**El entorno está listo cuando la IA puede construir ROGERS IA de principio a fin sin preguntar contexto.**

**Última actualización**: 2024














