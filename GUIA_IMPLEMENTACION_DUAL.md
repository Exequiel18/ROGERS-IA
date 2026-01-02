# 🚀 GUÍA DE IMPLEMENTACIÓN: ARQUITECTURA DUAL

## Componentes Creados

### 1. MCP Server (N8N) ✅
**Archivo:** `docs/n8n-workflows/mcp-validation-server.json`

**Funcionalidad:**
- Workflow separado e independiente
- Endpoint: `POST /webhook/mcp/validate-payment`
- Timeout: 360ms
- Validación de margen MP 3.5%
- Consulta RAG para reglas ROI

**Cómo importar:**
1. Ir a N8N dashboard
2. Click "Import from File"
3. Seleccionar `mcp-validation-server.json`
4. Configurar credenciales Supabase
5. Activar workflow

---

### 2. Redis Cache Client ✅
**Archivo:** `src/lib/cache/redis-client.ts`

**Funcionalidad:**
- Cache de validaciones de pago
- Cache de contexto RAG
- TTL configurable (default: 1 hora)
- Fallback automático

**Configuración requerida:**
```env
# .env.local
UPSTASH_REDIS_URL=https://xxxxx.upstash.io
UPSTASH_REDIS_TOKEN=xxxxx
```

**Obtener credenciales:**
1. Ir a https://upstash.com/
2. Crear cuenta gratuita
3. Crear Redis database
4. Copiar URL y Token

---

### 3. Antigravity MCP Client ✅
**Archivo:** `src/lib/mcp/antigravity-client.ts`

**Funcionalidad:**
- Validación de pagos con timeout 360ms
- Fallback automático a cache
- Cálculo local como último recurso
- Check de handoff requerido

**Uso:**
```typescript
import { antigravityMCP } from '@/lib/mcp/antigravity-client'

// Validar pago
const validation = await antigravityMCP.validatePayment(10000, userId)
console.log(validation.monto_neto) // 9650 (con comisión MP)

// Verificar handoff
const handoff = await antigravityMCP.checkHandoffRequired(conversationId)
if (handoff.requiresHandoff) {
  // Escalar a humano
}
```

---

### 4. Handoff Manager (WhatsApp) ✅
**Archivo:** `src/lib/whatsapp/handoff-manager.ts`

**Funcionalidad:**
- Detección de frustración (sentiment < 0.3)
- Detección de palabras clave de escalación
- Alertas WhatsApp al dueño
- Pausa/reanudación de IA
- Detección de oportunidades alto valor

**Configuración requerida:**
```env
# .env.local
OWNER_WHATSAPP_NUMBER=+5491XXXXXXXXX
```

**Uso:**
```typescript
import { handoffManager } from '@/lib/whatsapp/handoff-manager'

// Detectar handoff
const detection = await handoffManager.detectHandoffRequired(
  conversationId,
  message,
  sentimentScore
)

if (detection.requiresHandoff) {
  // Notificar dueño
  await handoffManager.notifyOwner(detection, conversationId, clientPhone)
  
  // Pausar IA
  await handoffManager.pauseAI(conversationId)
}
```

---

### 5. Migración Handoff ✅
**Archivo:** `supabase/migrations/009_handoff_support.sql`

**Ejecutar:**
1. Ir a Supabase Dashboard → SQL Editor
2. Copiar contenido de `009_handoff_support.sql`
3. Ejecutar
4. Verificar que columnas se agregaron a `conversaciones`

---

## Próximos Pasos

### Paso 1: Configurar Redis (5 min)
```bash
# 1. Crear cuenta en Upstash
# 2. Crear Redis database
# 3. Agregar credenciales a .env.local
```

### Paso 2: Importar MCP Workflow (10 min)
```bash
# 1. Ir a N8N
# 2. Importar mcp-validation-server.json
# 3. Configurar credenciales
# 4. Activar workflow
# 5. Copiar webhook URL
```

### Paso 3: Ejecutar Migración (2 min)
```bash
# 1. Ir a Supabase SQL Editor
# 2. Ejecutar 009_handoff_support.sql
```

### Paso 4: Configurar Variables (3 min)
```env
# Agregar a .env.local
UPSTASH_REDIS_URL=https://xxxxx.upstash.io
UPSTASH_REDIS_TOKEN=xxxxx
N8N_MCP_ENDPOINT=https://n8n-instance.app.n8n.cloud
OWNER_WHATSAPP_NUMBER=+5491XXXXXXXXX
```

### Paso 5: Testing (15 min)
```bash
# Test 1: Validación MCP
npm run dev
# Abrir http://localhost:3000/dashboard/pagos/nuevo
# Generar link de pago
# Verificar en Network tab que llama a MCP
# Verificar latencia < 360ms

# Test 2: Cache Fallback
# Detener N8N workflow
# Generar link de pago
# Verificar que usa cache o cálculo local

# Test 3: Handoff WhatsApp
# Enviar mensaje con frustración
# Verificar que dueño recibe alerta
# Verificar que IA se pausa
```

---

## Métricas de Éxito

### ✅ Latencia < 360ms
- MCP responde en < 360ms
- Cache fallback funciona
- Cálculo local como último recurso

### ✅ Handoff Funcional
- Detección de frustración
- Alertas WhatsApp al dueño
- IA pausada correctamente

### ✅ Protección de Margen
- Comisión MP 3.5% siempre aplicada
- Validación en cada pago
- Logs en agent_logs

---

## Arquitectura Final

```
┌─────────────────────────────────────────┐
│         CURSOR (Frontend)               │
│  ┌───────────────────────────────────┐  │
│  │ • Formulario de pago              │  │
│  │ • Validación con MCP Client       │  │
│  │ • Timeout 360ms                   │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
              ↕️ MCP Protocol
┌─────────────────────────────────────────┐
│       ANTIGRAVITY (Backend/N8N)         │
│  ┌───────────────────────────────────┐  │
│  │ MCP Server (Workflow Separado)    │  │
│  │ • RAG Query                       │  │
│  │ • Margin Validation               │  │
│  │ • Response < 360ms                │  │
│  └───────────────────────────────────┘  │
│  ┌───────────────────────────────────┐  │
│  │ WhatsApp Processor                │  │
│  │ • Handoff Detection               │  │
│  │ • Owner Alert                     │  │
│  │ • AI Pause                        │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
              ↕️ Cache Layer
┌─────────────────────────────────────────┐
│         REDIS (Upstash)                 │
│  • Payment Validations (1h TTL)         │
│  • RAG Context (1h TTL)                 │
│  • Fallback < 360ms                     │
└─────────────────────────────────────────┘
```

---

**Estado:** ✅ Componentes implementados  
**Pendiente:** Configuración de credenciales y testing  
**Tiempo estimado:** 35 minutos para configuración completa
