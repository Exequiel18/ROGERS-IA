# 📱 Prompt para Workflow de Procesamiento WhatsApp

## 🎯 Prompt para n8n AI Workflow Builder

Copia y pega este prompt completo en el **AI Workflow Builder** de n8n:

---

```
Crea un workflow de n8n para procesar mensajes de WhatsApp Business API en ROGERS IA. 

El workflow debe comenzar con un nodo Webhook (POST) que reciba mensajes de WhatsApp en el path "whatsapp-message". 

Luego debe:

1. **Extraer datos del mensaje**: Usa un nodo Code para extraer del body del webhook:
   - from (número de WhatsApp)
   - message (texto del mensaje)
   - messageId (ID del mensaje)
   - timestamp

2. **Buscar cliente en Supabase**: Usa HTTP Request para consultar la tabla "clients" filtrando por whatsapp = from. Necesitas obtener:
   - id (client_id)
   - user_id
   - score_calificacion

3. **Consultar contexto RAG**: Usa HTTP Request para consultar Supabase knowledge_base filtrando por user_id y activo=true. Limita a 5 resultados. Esto proporciona contexto del negocio para generar respuestas personalizadas.

4. **Generar respuesta con OpenAI**: Usa el nodo OpenAI Chat Model (GPT-4o) con:
   - System prompt: "Eres el Agente Operador de ROGERS IA. Tu objetivo es CERRAR VENTAS, no solo responder preguntas. Responde en español argentino usando 'vos'. Sé profesional pero cercano. Si detectás intención de compra, presioná para el cierre."
   - User prompt: "Mensaje del cliente: [mensaje]. Generá una respuesta que cierre la venta."
   - Incluye el contexto RAG en el system prompt

5. **Detectar handoff**: Usa Code para detectar si el mensaje contiene palabras como "hablar con humano", "operador", "frustrado". Si es así, marca requiresHandoff = true.

6. **Enviar respuesta por WhatsApp**: Usa HTTP Request para enviar mensaje a WhatsApp Business API:
   - URL: https://graph.facebook.com/v18.0/{WHATSAPP_PHONE_NUMBER_ID}/messages
   - Method: POST
   - Headers: Authorization: Bearer {WHATSAPP_ACCESS_TOKEN}
   - Body: messaging_product: "whatsapp", to: [from], type: "text", text: { body: [respuesta generada] }

7. **Registrar en agent_logs**: Usa HTTP Request para insertar en Supabase agent_logs:
   - user_id, client_id, conversacion_id, tipo_evento: "mensaje"
   - mensaje_usuario, respuesta_agente
   - metadata con contextUsed y requiresHandoff

8. **Si scoring > 70%**: Usa nodo IF para verificar si score_calificacion > 70. Si es así:
   - Genera link de pago llamando a /api/mercadopago/create-payment
   - Envía el link por WhatsApp automáticamente

9. **Responder al webhook**: Usa Respond to Webhook con success: true y detalles del procesamiento.

Variables de entorno necesarias:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- OPENAI_API_KEY
- WHATSAPP_ACCESS_TOKEN
- WHATSAPP_PHONE_NUMBER_ID
- NEXT_PUBLIC_APP_URL (opcional, para generar links de pago)
```

---

## 📋 Instrucciones Paso a Paso

### 1. Crear Workflow en n8n

1. Abre n8n: https://exequiel999.app.n8n.cloud
2. Ve a **Workflows** > **New Workflow**
3. Haz clic en **AI Workflow Builder** (si está disponible)
4. Pega el prompt de arriba
5. n8n generará el workflow automáticamente

### 2. O Importar Manualmente

1. Ve a **Workflows** > **Import from File**
2. Selecciona: `docs/n8n-workflows/whatsapp-message-processor-workflow.json`
3. Revisa y ajusta la configuración

### 3. Configurar Variables de Entorno

En el workflow, configura estas variables:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
OPENAI_API_KEY=tu_openai_key
WHATSAPP_ACCESS_TOKEN=tu_whatsapp_token
WHATSAPP_PHONE_NUMBER_ID=tu_phone_number_id
NEXT_PUBLIC_APP_URL=https://tu-app.vercel.app
```

### 4. Configurar Webhook

1. El webhook estará disponible en: `https://exequiel999.app.n8n.cloud/webhook/whatsapp-message`
2. Configura este URL en Meta Dashboard (WhatsApp Business API)
3. Verifica que el método sea POST

### 5. Activar Workflow

1. Haz clic en el toggle **Active** en la esquina superior derecha
2. El workflow estará listo para recibir mensajes

---

## 🔄 Flujo del Workflow

```
WhatsApp Webhook
    ↓
Extraer Mensaje
    ↓
┌─────────────────┬─────────────────┐
│ Buscar Cliente  │ Consultar RAG   │
│ en Supabase     │ (Contexto)      │
└────────┬────────┴────────┬────────┘
         │                 │
         └────────┬────────┘
                  ↓
         Generar Respuesta (OpenAI)
                  ↓
         ┌────────────────┐
         │ Detectar Handoff│
         └────────┬────────┘
                  ↓
         Enviar por WhatsApp
                  ↓
         Registrar en agent_logs
                  ↓
         ┌─────────────────┐
         │ Si Scoring > 70%│
         └────────┬─────────┘
         ┌────────┴────────┐
    SÍ   │                │ NO
         ↓                ↓
Generar Link      Responder Éxito
de Pago
         ↓
Enviar Link
por WhatsApp
         ↓
Responder Éxito
```

---

## ✅ Funcionalidades Implementadas

- ✅ Recibe mensajes de WhatsApp Business API
- ✅ Busca cliente en Supabase
- ✅ Consulta contexto RAG (knowledge_base)
- ✅ Genera respuesta inteligente con OpenAI
- ✅ Detecta si requiere handoff humano
- ✅ Envía respuesta por WhatsApp
- ✅ Registra en agent_logs
- ✅ Detecta intención de pago (scoring > 70%)
- ✅ Genera y envía link de pago automáticamente

---

## 🧪 Probar el Workflow

### Opción 1: Desde Meta Dashboard
1. Envía un mensaje de prueba desde WhatsApp
2. Verifica que el webhook reciba el mensaje
3. Revisa la ejecución en n8n

### Opción 2: Desde tu App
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
            "text": { "body": "Hola, quiero información" },
            "type": "text"
          }]
        }
      }]
    }]
  }'
```

---

## 📊 Resultado Esperado

Cuando el workflow funciona correctamente:
- ✅ Mensaje recibido y procesado
- ✅ Respuesta generada con contexto RAG
- ✅ Respuesta enviada por WhatsApp
- ✅ Registrado en agent_logs
- ✅ Si scoring > 70%, link de pago generado y enviado

---

**Workflow listo para usar** 🚀





