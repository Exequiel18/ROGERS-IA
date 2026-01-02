# 🎯 Integración Cursor + n8n - Sistema de Supervisión MAS

## 🏗️ Arquitectura del Supervisor

```
┌─────────────┐
│   Cursor    │
│   (Editor)  │
└──────┬──────┘
       │ POST /api/cursor/supervise
       ▼
┌─────────────────────────────────┐
│   Code Supervisor (MAS)         │
│   ┌──────────────────────────┐ │
│   │ Agente Arquitectura       │ │
│   │ - Límite 500 líneas       │ │
│   │ - Modularidad             │ │
│   │ - SRP                     │ │
│   └──────────────────────────┘ │
│   ┌──────────────────────────┐ │
│   │ Agente Fiscal             │ │
│   │ - Comisión MP 3.5%        │ │
│   │ - Compliance AFIP/ARCA     │ │
│   │ - No negro puro           │ │
│   └──────────────────────────┘ │
│   ┌──────────────────────────┐ │
│   │ Agente UX                 │ │
│   │ - Botones 48dp mínimo     │ │
│   │ - Accesibilidad           │ │
│   │ - TTFV < 3 min            │ │
│   └──────────────────────────┘ │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│   Supabase (RAG)                │
│   - Consulta reglas FOCO+       │
│   - Knowledge Base              │
│   - Contexto histórico          │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│   n8n (Orquestación)             │
│   - Workflow de supervisión     │
│   - Alertas de deploy bloqueado │
│   - Integración con agentes     │
└─────────────────────────────────┘
```

## 🎯 Agentes Supervisores

### 1. Agente de Arquitectura

**Responsabilidades**:
- ✅ Validar límite de 500 líneas por archivo
- ✅ Verificar estructura `/src`
- ✅ Validar modularidad (componentes < 300 líneas, utils < 400)
- ✅ Rechazar uso de `any` en TypeScript
- ✅ Sugerir nombres descriptivos

**Reglas BMAD**:
- REGLA #1: Límite de líneas (500)
- REGLA #2: Arquitectura `/src`
- REGLA #3: Modularidad
- REGLA #8: Código limpio

### 2. Agente Fiscal

**Responsabilidades**:
- ✅ Validar que se reste comisión Mercado Pago (3.5%)
- ✅ Verificar compliance AFIP/ARCA (RG 4290/91)
- ✅ Validar protección de datos (Ley 25.326)
- ✅ Rechazar uso de negro puro (#000000)

**Reglas BMAD**:
- REGLA #6: Compliance Argentina
- REGLA #10: Estilo visual (#121212)

### 3. Agente UX

**Responsabilidades**:
- ✅ Validar botones mínimo 48dp (12x12 Tailwind)
- ✅ Botones críticos aún más grandes (14x14)
- ✅ Rechazar negro puro (#000000)
- ✅ Validar accesibilidad (aria-labels, alt text)
- ✅ Verificar TTFV < 3 minutos

**Reglas BMAD**:
- REGLA #7: TTFV < 3 minutos
- REGLA #10: Estilo visual
- REGLA #11: Accesibilidad

## 🔄 Flujo de Supervisión

### 1. Recepción de Código

```typescript
POST /api/cursor/supervise
{
  "code": "...",
  "filePath": "src/components/PaymentButton.tsx",
  "context": {
    "action": "save" | "deploy" | "commit"
  }
}
```

### 2. Consulta RAG (Supabase)

```sql
SELECT contenido, metadata, tipo
FROM knowledge_base
WHERE tipo = 'politica'
  AND (categoria = 'BMAD' OR categoria = 'FOCO+' OR categoria = 'compliance')
```

### 3. Validación Paralela

Los tres agentes validan en paralelo:
- Arquitectura: líneas, estructura, modularidad
- Fiscal: comisiones, compliance, colores
- UX: botones, accesibilidad, TTFV

### 4. Veredicto Final

```typescript
{
  approved: boolean,
  verdict: 'approved' | 'rejected' | 'warning',
  agents: { ... },
  criticalIssues: string[],
  warnings: string[],
  suggestions: string[]
}
```

### 5. Bloqueo de Deploy (si aplica)

Si `context.action === 'deploy'` y hay issues críticos:
- ❌ Bloquea deploy automáticamente
- 📢 Dispara alerta a n8n
- 📝 Registra en `agent_logs`

## 📋 Workflow n8n

El workflow en n8n (`cursor-supervisor-workflow.json`) incluye:

1. **Webhook**: Recibe código desde Cursor
2. **AI Supervisor**: GPT-4o coordina agentes
3. **RAG Supabase**: Consulta reglas
4. **Validadores**:
   - Negro puro (#000000)
   - Límite de líneas (500)
   - Comisión Mercado Pago (3.5%)
5. **Merge**: Combina validaciones
6. **If/Else**: Aprobado/Rechazado
7. **Respond**: Devuelve veredicto

## 🚀 Activación

### 1. Importar Workflow en n8n

```bash
# En n8n, importa el workflow:
docs/n8n-workflows/cursor-supervisor-workflow.json
```

### 2. Configurar Variables de Entorno

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
OPENAI_API_KEY=...
N8N_API_URL=http://localhost:5678
```

### 3. Activar Endpoint

El endpoint ya está disponible en:
```
POST http://localhost:3000/api/cursor/supervise
```

### 4. Configurar MCP en Cursor

Ver: `docs/MCP_CURSOR_CONFIG.md`

## 📊 Monitoreo

### Logs en Supabase

Todas las validaciones se registran en `agent_logs`:

```sql
SELECT *
FROM agent_logs
WHERE metadata->>'event_type' = 'code_supervision'
ORDER BY created_at DESC
LIMIT 10;
```

### Dashboard de Supervisión

Próximamente: Dashboard en `/dashboard/supervision` para ver:
- Tasa de aprobación
- Issues más comunes
- Agentes más activos
- Tendencias de código

## 🎯 Casos de Uso

### 1. Guardar Archivo

```typescript
// Cursor detecta guardado
// → Llama a /api/cursor/supervise
// → Agentes validan
// → Si hay issues, muestra advertencia en Cursor
```

### 2. Pre-Commit Hook

```bash
# .git/hooks/pre-commit
#!/bin/sh
curl -X POST http://localhost:3000/api/cursor/supervise \
  -d "{\"code\": \"$(git diff --cached)\", \"context\": {\"action\": \"commit\"}}"
# Si no approved, bloquea commit
```

### 3. Pre-Deploy

```typescript
// En Vercel, antes de deploy:
// → Valida todos los archivos cambiados
// → Si hay issues críticos, bloquea deploy
// → Dispara alerta a n8n
```

## 🔧 Personalización

### Agregar Nuevo Validador

1. Crear clase en `src/lib/agents/supervisors/`
2. Implementar método `validate()`
3. Agregar a `CodeSupervisor.superviseCode()`

### Modificar Reglas

1. Actualizar reglas en Supabase (`knowledge_base`)
2. Los agentes las consultan automáticamente vía RAG
3. No requiere cambios en código

## 📚 Referencias

- **BMAD Rules**: Ver `README_TECNICO.md`
- **n8n Workflow**: `docs/n8n-workflows/cursor-supervisor-workflow.json`
- **MCP Config**: `docs/MCP_CURSOR_CONFIG.md`
- **API Docs**: `http://localhost:3000/api/cursor/supervise` (GET para status)

---

**Generado**: 2025-01-27  
**Sistema**: ROGERS IA - FOCO+  
**Arquitectura**: MAS (Multi-Agent System) + RAG





