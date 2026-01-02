# 🔗 Configuración MCP para Cursor - Supervisor de Código

## Protocolo MCP (Model Context Protocol)

MCP permite que Cursor se comunique directamente con n8n para supervisión de código en tiempo real.

## 📋 Configuración en Cursor

### 1. Abrir Configuración MCP

1. En Cursor, ve a **Settings** (⚙️)
2. Busca **MCP** o **Model Context Protocol**
3. Haz clic en **Add Server**

### 2. Configurar Servidor MCP

**Nombre del Servidor**: `n8n-code-supervisor`

**Tipo**: `command`

**Comando**:
```bash
curl -X POST http://localhost:3000/api/cursor/supervise \
  -H "Content-Type: application/json" \
  -d "{\"code\": \"$(cat)\", \"filePath\": \"$CURSOR_FILE_PATH\", \"context\": {\"action\": \"save\"}}"
```

**Alternativa (usando clipboard)**:
```bash
curl -X POST http://localhost:3000/api/cursor/supervise \
  -H "Content-Type: application/json" \
  -d "{\"code\": \"$CLIPBOARD\", \"filePath\": \"$CURSOR_FILE_PATH\", \"context\": {\"action\": \"save\"}}"
```

### 3. Configurar Atajo de Teclado (Opcional)

1. Ve a **Settings > Keyboard Shortcuts**
2. Busca "MCP" o "Supervisor"
3. Asigna un atajo (ej: `Cmd+Shift+S` para supervisar)

### 4. Usar en Cursor

#### Opción A: Comando en Chat
```
@n8n-code-supervisor supervisa este código
```

#### Opción B: Atajo de Teclado
Presiona el atajo configurado para supervisar el archivo actual.

#### Opción C: Integración Automática
El supervisor se ejecuta automáticamente antes de:
- Guardar archivos (`onSave`)
- Hacer commit (`pre-commit hook`)
- Deploy (`pre-deploy hook`)

## 🔧 Configuración Avanzada

### Variables de Entorno

Asegúrate de tener estas variables en `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=tu_url_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_key_anon
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key
N8N_API_URL=http://localhost:5678
OPENAI_API_KEY=tu_openai_key
```

### Webhook de n8n

Si quieres que n8n también reciba las solicitudes directamente:

```bash
# URL del webhook en n8n
http://localhost:5678/webhook/cursor-supervisor
```

## 📊 Respuesta del Supervisor

El supervisor devuelve:

```json
{
  "approved": true,
  "verdict": "approved" | "rejected" | "warning",
  "agents": {
    "architecture": {
      "approved": true,
      "issues": [],
      "score": 95
    },
    "fiscal": {
      "approved": true,
      "issues": [],
      "score": 100
    },
    "ux": {
      "approved": true,
      "issues": [],
      "score": 90
    }
  },
  "criticalIssues": [],
  "warnings": [],
  "suggestions": []
}
```

## 🚨 Bloqueo de Deploy

Si el código tiene issues críticos y el contexto es `deploy`, el supervisor:
1. Bloquea el deploy automáticamente
2. Dispara alerta a n8n
3. Registra el evento en `agent_logs`

## 📝 Ejemplo de Uso

```typescript
// En Cursor, escribe:
@n8n-code-supervisor supervisa este archivo

// El supervisor analiza y responde:
✅ Aprobado por Agente de Arquitectura (Score: 95/100)
✅ Aprobado por Agente Fiscal (Score: 100/100)
⚠️  Advertencia de Agente UX: Considera agregar aria-label a botones

Veredicto: APPROVED con advertencias
```

---

**Generado**: 2025-01-27  
**Sistema**: ROGERS IA - FOCO+





