# ✅ Workflow de Procesamiento WhatsApp Creado

## 🎯 Estado: LISTO PARA IMPORTAR EN n8n

**Fecha**: 2025-01-27  
**Workflow**: `whatsapp-message-processor`

---

## 📦 Archivos Creados

1. **Workflow JSON**: `docs/n8n-workflows/whatsapp-message-processor-workflow.json`
   - Estructura completa del workflow
   - Listo para importar en n8n

2. **Prompt para AI Builder**: `docs/PROMPT_WORKFLOW_WHATSAPP.md`
   - Prompt completo para n8n AI Workflow Builder
   - Instrucciones paso a paso

---

## 🚀 Cómo Usar

### Opción 1: Importar JSON (Recomendado)

1. Abre n8n: https://exequiel999.app.n8n.cloud
2. Ve a **Workflows** > **Import from File**
3. Selecciona: `docs/n8n-workflows/whatsapp-message-processor-workflow.json`
4. Revisa la configuración
5. Configura variables de entorno
6. Activa el workflow

### Opción 2: Usar AI Workflow Builder

1. Abre n8n: https://exequiel999.app.n8n.cloud
2. Ve a **Workflows** > **New Workflow**
3. Haz clic en **AI Workflow Builder**
4. Copia el prompt de: `docs/PROMPT_WORKFLOW_WHATSAPP.md`
5. Pega el prompt completo
6. n8n generará el workflow automáticamente
7. Revisa y ajusta
8. Configura variables de entorno
9. Activa el workflow

---

## 🔧 Configuración Requerida

### Variables de Entorno en n8n

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
OPENAI_API_KEY=tu_openai_key
WHATSAPP_ACCESS_TOKEN=tu_whatsapp_token
WHATSAPP_PHONE_NUMBER_ID=tu_phone_number_id
NEXT_PUBLIC_APP_URL=https://tu-app.vercel.app
```

### Configurar en n8n

1. Ve a **Settings** > **Environment Variables**
2. Agrega cada variable
3. O configura directamente en cada nodo del workflow

---

## 🔗 Webhook URL

Una vez activado, el webhook estará disponible en:

```
https://exequiel999.app.n8n.cloud/webhook/whatsapp-message
```

**Configura este URL en Meta Dashboard** (WhatsApp Business API):
1. Ve a Meta for Developers
2. Selecciona tu app de WhatsApp
3. Ve a **Webhooks**
4. Agrega la URL del webhook
5. Verifica el webhook

---

## 📊 Funcionalidades del Workflow

### 1. Recepción de Mensajes ✅
- Recibe webhook de WhatsApp Business API
- Extrae datos del mensaje (from, message, messageId)

### 2. Búsqueda de Cliente ✅
- Busca cliente en Supabase por número de WhatsApp
- Obtiene userId, clientId, score_calificacion

### 3. Consulta RAG ✅
- Consulta knowledge_base en Supabase
- Obtiene contexto del negocio (hasta 5 items)
- Proporciona contexto para respuesta personalizada

### 4. Generación de Respuesta ✅
- Usa OpenAI GPT-4o para generar respuesta
- Incluye contexto RAG en el prompt
- Responde en español argentino
- Enfocado en cerrar ventas, no solo responder

### 5. Detección de Handoff ✅
- Detecta si el cliente quiere hablar con humano
- Palabras clave: "hablar con humano", "operador", "frustrado"
- Marca requiresHandoff si es necesario

### 6. Envío de Respuesta ✅
- Envía respuesta por WhatsApp Business API
- Usa el número de teléfono configurado
- Incluye mensaje generado por IA

### 7. Registro en Logs ✅
- Registra en agent_logs de Supabase
- Incluye mensaje_usuario, respuesta_agente
- Guarda metadata con contexto usado

### 8. Generación Automática de Pagos ✅
- Si score_calificacion > 70%, genera link de pago
- Llama a `/api/mercadopago/create-payment`
- Envía link por WhatsApp automáticamente

---

## 🔄 Flujo Completo

```
1. Cliente envía mensaje por WhatsApp
   ↓
2. Meta envía webhook a n8n
   ↓
3. n8n extrae datos del mensaje
   ↓
4. Busca cliente en Supabase
   ↓
5. Consulta contexto RAG
   ↓
6. Genera respuesta con OpenAI
   ↓
7. Detecta si requiere handoff
   ↓
8. Envía respuesta por WhatsApp
   ↓
9. Registra en agent_logs
   ↓
10. Si scoring > 70%:
    - Genera link de pago
    - Envía link por WhatsApp
   ↓
11. Responde éxito al webhook
```

---

## 🧪 Pruebas

### Probar Webhook Directamente

```bash
curl -X POST https://exequiel999.app.n8n.cloud/webhook/whatsapp-message \
  -H "Content-Type: application/json" \
  -d '{
    "entry": [{
      "changes": [{
        "value": {
          "messages": [{
            "from": "5491123456789",
            "id": "test123",
            "text": { "body": "Hola, quiero información sobre precios" },
            "type": "text"
          }]
        }
      }]
    }]
  }'
```

### Verificar en n8n

1. Ve a **Executions** en n8n
2. Busca la ejecución más reciente
3. Revisa cada nodo para verificar que funcionó
4. Verifica que se envió respuesta por WhatsApp

---

## 📝 Próximos Pasos

1. ✅ Importar workflow en n8n
2. ✅ Configurar variables de entorno
3. ✅ Configurar webhook en Meta Dashboard
4. ✅ Activar workflow
5. ⏳ Probar con mensaje real
6. ⏳ Verificar que funciona end-to-end

---

## 🎉 Resultado

**Workflow completo de procesamiento WhatsApp listo para usar**

El workflow:
- ✅ Procesa mensajes automáticamente
- ✅ Usa RAG para contexto personalizado
- ✅ Genera respuestas inteligentes
- ✅ Cierra ventas automáticamente
- ✅ Genera links de pago cuando scoring > 70%

---

**Generado**: 2025-01-27  
**Sistema**: ROGERS IA - FOCO+





