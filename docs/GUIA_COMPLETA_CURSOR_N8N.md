# 🎯 Guía Completa: Integración Cursor + n8n

## 🚀 Configuración Rápida (5 minutos)

### Paso 1: Verificar APIs Configuradas

```bash
# Verificar que las APIs estén configuradas
npm run setup:cursor-n8n
```

Este script verifica:
- ✅ Conexión con n8n
- ✅ Workflow JSON disponible
- ✅ Endpoint de supervisión activo
- ✅ Variables de entorno configuradas

### Paso 2: Importar Workflow en n8n

1. **Abre n8n**: http://localhost:5678
2. **Importa workflow**:
   - Ve a **Workflows** > **Import from File**
   - Selecciona: `docs/n8n-workflows/cursor-supervisor-workflow.json`
   - Haz clic en **Import**

3. **Configura Variables de Entorno en n8n**:
   - Ve a **Settings** > **Environment Variables**
   - O configura directamente en cada nodo:
     - `NEXT_PUBLIC_SUPABASE_URL`: Tu URL de Supabase
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Tu anon key
     - `OPENAI_API_KEY`: Tu API key de OpenAI

4. **Activa el Workflow**:
   - Haz clic en el toggle **Active** en la esquina superior derecha

### Paso 3: Probar Integración

```bash
# Probar el supervisor
npm run test:supervisor

# O probar directamente
curl -X POST http://localhost:3000/api/cursor/supervise \
  -H "Content-Type: application/json" \
  -d '{
    "code": "export function Test() { return <button>Click</button> }",
    "filePath": "src/components/Test.tsx",
    "context": { "action": "save" }
  }'
```

### Paso 4: Configurar MCP en Cursor

Ver: `docs/MCP_CURSOR_CONFIG.md`

---

## 📋 Arquitectura Completa

```
┌─────────────┐
│   Cursor    │
│   (Editor)  │
└──────┬──────┘
       │ POST /api/cursor/supervise
       ▼
┌─────────────────────────────────┐
│   Code Supervisor (Next.js)     │
│   - Agente Arquitectura          │
│   - Agente Fiscal                │
│   - Agente UX                    │
└──────┬──────────────────────────┘
       │
       ├──► Supabase (RAG)
       │    - Consulta reglas FOCO+
       │
       └──► n8n (Orquestación)
            - Workflow de supervisión
            - Alertas de deploy bloqueado
```

---

## 🔧 Endpoints Disponibles

### 1. Supervisar Código
```
POST /api/cursor/supervise
Content-Type: application/json

{
  "code": "...",
  "filePath": "src/components/Button.tsx",
  "context": {
    "action": "save" | "deploy" | "commit"
  }
}
```

**Respuesta**:
```json
{
  "approved": true,
  "verdict": "approved",
  "agents": {
    "architecture": { "approved": true, "score": 95 },
    "fiscal": { "approved": true, "score": 100 },
    "ux": { "approved": true, "score": 90 }
  },
  "criticalIssues": [],
  "warnings": [],
  "suggestions": []
}
```

### 2. Estado del Supervisor
```
GET /api/cursor/supervise
```

### 3. Gestionar Workflow n8n
```
POST /api/n8n/workflows/cursor-supervisor
{
  "action": "create" | "update" | "activate"
}
```

### 4. Estado de n8n
```
GET /api/n8n/workflows/cursor-supervisor
```

---

## 🎯 Agentes Supervisores

### Agente de Arquitectura
- ✅ Límite 500 líneas
- ✅ Estructura `/src`
- ✅ Modularidad (componentes < 300, utils < 400)
- ✅ No usar `any`

### Agente Fiscal
- ✅ Comisión Mercado Pago 3.5%
- ✅ Compliance AFIP/ARCA
- ✅ No usar negro puro (#000000)

### Agente UX
- ✅ Botones mínimo 48dp (12x12 Tailwind)
- ✅ Accesibilidad
- ✅ TTFV < 3 minutos

---

## 🔄 Flujo Completo

### 1. Cursor envía código
```typescript
// En Cursor, con MCP configurado:
@n8n-code-supervisor supervisa este archivo
```

### 2. Supervisor valida
- Consulta reglas desde Supabase (RAG)
- Ejecuta 3 agentes en paralelo
- Genera veredicto

### 3. Si hay issues críticos
- ❌ Bloquea deploy (si `action === 'deploy'`)
- 📢 Dispara alerta a n8n
- 📝 Registra en `agent_logs`

### 4. n8n procesa
- Recibe alerta (si aplica)
- Ejecuta acciones automáticas
- Notifica al usuario

---

## 📊 Monitoreo

### Ver Logs en Supabase
```sql
SELECT *
FROM agent_logs
WHERE metadata->>'event_type' = 'code_supervision'
ORDER BY created_at DESC
LIMIT 10;
```

### Ver Estado del Supervisor
```bash
curl http://localhost:3000/api/cursor/supervise
```

### Ver Estado de n8n
```bash
curl http://localhost:3000/api/n8n/workflows/cursor-supervisor
```

---

## 🚨 Solución de Problemas

### n8n no conecta
1. Verifica que n8n esté corriendo: http://localhost:5678
2. Verifica `N8N_API_URL` en `.env.local`
3. Ejecuta: `npm run setup:cursor-n8n`

### Workflow no se activa
1. Verifica que el workflow esté importado
2. Verifica variables de entorno en n8n
3. Revisa logs de n8n

### Supervisor no responde
1. Verifica que el servidor esté corriendo: `npm run dev`
2. Verifica endpoint: `GET /api/cursor/supervise`
3. Revisa logs del servidor

### MCP no funciona en Cursor
1. Verifica configuración en `docs/MCP_CURSOR_CONFIG.md`
2. Verifica que el endpoint esté accesible
3. Prueba el comando curl manualmente

---

## 📚 Referencias

- **Workflow n8n**: `docs/n8n-workflows/cursor-supervisor-workflow.json`
- **Configuración MCP**: `docs/MCP_CURSOR_CONFIG.md`
- **Integración completa**: `docs/CURSOR_N8N_INTEGRATION.md`
- **API Docs**: Ver endpoints arriba

---

**Generado**: 2025-01-27  
**Sistema**: ROGERS IA - FOCO+  
**Estado**: ✅ COMPLETO Y OPERATIVO





