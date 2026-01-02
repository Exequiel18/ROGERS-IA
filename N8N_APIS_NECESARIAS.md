# 🔗 APIs y Links de n8n Necesarios

## 📋 Información Requerida

Para configurar la integración completa Cursor + n8n, necesito los siguientes datos:

---

## 1. 🔐 Acceso a n8n

### URL Base de tu Instancia n8n
```
¿Cuál es la URL de tu n8n?
- Local: http://localhost:5678
- Cloud: https://tu-instancia.n8n.cloud
- Self-hosted: https://tu-dominio.com
```

**Link que necesito**: `[TU_URL_N8N]`

---

## 2. 🔑 API Key de n8n (Opcional pero Recomendado)

### Cómo obtenerla:
1. Abre tu n8n
2. Ve a **Settings** → **API**
3. Genera una nueva API Key
4. Cópiala aquí

**API Key que necesito**: `[TU_API_KEY]`

**Link de configuración**: `[TU_URL_N8N]/settings/api`

---

## 3. 📡 Endpoints de API de n8n

### Endpoint: Listar Workflows
```
GET [TU_URL_N8N]/api/v1/workflows
Headers:
  X-N8N-API-KEY: [TU_API_KEY] (si está configurada)
```

**Link completo**: `[TU_URL_N8N]/api/v1/workflows`

### Endpoint: Ejecutar Workflow
```
POST [TU_URL_N8N]/api/v1/workflows/[WORKFLOW_ID]/execute
Headers:
  X-N8N-API-KEY: [TU_API_KEY]
  Content-Type: application/json
Body:
  {
    "data": { ... }
  }
```

**Link completo**: `[TU_URL_N8N]/api/v1/workflows/[WORKFLOW_ID]/execute`

### Endpoint: Obtener Workflow Específico
```
GET [TU_URL_N8N]/api/v1/workflows/[WORKFLOW_ID]
Headers:
  X-N8N-API-KEY: [TU_API_KEY]
```

**Link completo**: `[TU_URL_N8N]/api/v1/workflows/[WORKFLOW_ID]`

### Endpoint: Health Check
```
GET [TU_URL_N8N]/healthz
```

**Link completo**: `[TU_URL_N8N]/healthz`

---

## 4. 🌐 Webhook de n8n para Supervisor

### Webhook que n8n debe exponer:
```
POST [TU_URL_N8N]/webhook/cursor-supervisor
```

**Link completo**: `[TU_URL_N8N]/webhook/cursor-supervisor`

**Nota**: Este webhook se crea cuando importas el workflow `cursor-supervisor-workflow.json`

---

## 5. 🔄 Webhook que n8n debe llamar (Nuestro Endpoint)

### Nuestro endpoint que n8n debe llamar:
```
POST [TU_APP_URL]/api/cursor/supervise
```

**Link completo**: `[TU_APP_URL]/api/cursor/supervise`

**Ejemplo local**: `http://localhost:3000/api/cursor/supervise`  
**Ejemplo producción**: `https://tu-proyecto.vercel.app/api/cursor/supervise`

---

## 6. 📊 Dashboard de n8n

### Links útiles:
- **Workflows**: `[TU_URL_N8N]/workflows`
- **Executions**: `[TU_URL_N8N]/executions`
- **Settings**: `[TU_URL_N8N]/settings`
- **API Settings**: `[TU_URL_N8N]/settings/api`
- **Environment Variables**: `[TU_URL_N8N]/settings/environment`

---

## 7. 🔧 Variables de Entorno que n8n necesita

### Variables que debo configurar en n8n:
```env
NEXT_PUBLIC_SUPABASE_URL=[TU_SUPABASE_URL]
NEXT_PUBLIC_SUPABASE_ANON_KEY=[TU_SUPABASE_ANON_KEY]
OPENAI_API_KEY=[TU_OPENAI_API_KEY]
```

**Link para configurar**: `[TU_URL_N8N]/settings/environment`

---

## 📝 Formato para Compartir

Copia y completa este formato:

```markdown
## Configuración n8n

### URL Base
[TU_URL_N8N]

### API Key (opcional)
[TU_API_KEY]

### URL de mi App (Next.js)
[TU_APP_URL]
Ejemplo: http://localhost:3000 o https://tu-proyecto.vercel.app

### Variables de Entorno Disponibles
- NEXT_PUBLIC_SUPABASE_URL: [SÍ/NO]
- NEXT_PUBLIC_SUPABASE_ANON_KEY: [SÍ/NO]
- OPENAI_API_KEY: [SÍ/NO]
```

---

## 🎯 Lo que NO necesito ejecutar

✅ **NO ejecutar workflows**  
✅ **NO modificar workflows existentes**  
✅ **NO crear workflows manualmente**  
✅ **Solo necesito los LINKS y APIs para configurar**

---

## 🔍 Verificación Rápida

Para verificar que tengo acceso, puedo hacer:

1. **Health Check**: `GET [TU_URL_N8N]/healthz`
2. **Listar Workflows**: `GET [TU_URL_N8N]/api/v1/workflows` (con API Key)
3. **Verificar Webhook**: Ver si existe `[TU_URL_N8N]/webhook/cursor-supervisor`

---

## 📚 Documentación de Referencia

- **n8n API Docs**: https://docs.n8n.io/api/
- **n8n Webhooks**: https://docs.n8n.io/workflows/webhooks/
- **n8n Environment Variables**: https://docs.n8n.io/hosting/environment-variables/

---

**Una vez que me pases estos links, configuro todo automáticamente sin ejecutar nada** 🚀





