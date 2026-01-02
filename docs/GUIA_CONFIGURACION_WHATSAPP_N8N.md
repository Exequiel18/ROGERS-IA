# 🔧 Guía Completa: Configuración Workflow WhatsApp en n8n

## 📋 Configuración Paso a Paso

### 1. Importar Workflow

#### Opción A: Importar JSON
1. Abre n8n: https://exequiel999.app.n8n.cloud
2. Ve a **Workflows** > **Import from File**
3. Selecciona: `docs/n8n-workflows/whatsapp-message-processor-workflow.json`
4. El workflow se importará con todos los nodos

#### Opción B: Crear desde Cero con AI Builder
1. Ve a **Workflows** > **New Workflow**
2. Haz clic en **AI Workflow Builder**
3. Copia el prompt de `docs/PROMPT_WORKFLOW_WHATSAPP.md`
4. Pega el prompt completo
5. n8n generará el workflow automáticamente

---

## 2. Configurar Variables de Entorno

### En n8n Settings

1. Ve a **Settings** > **Environment Variables**
2. Agrega estas variables:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_aqui
OPENAI_API_KEY=sk-tu_openai_key_aqui
WHATSAPP_ACCESS_TOKEN=tu_whatsapp_token_aqui
WHATSAPP_PHONE_NUMBER_ID=123456789012345
NEXT_PUBLIC_APP_URL=https://tu-app.vercel.app
```

### O Configurar en Cada Nodo

Si prefieres configurar directamente en los nodos, reemplaza:
- `{{ $env.NEXT_PUBLIC_SUPABASE_URL }}` → Tu URL de Supabase
- `{{ $env.OPENAI_API_KEY }}` → Tu API Key de OpenAI
- etc.

---

## 3. Configurar Nodos Específicos

### Nodo: Webhook - WhatsApp

**Configuración**:
- **HTTP Method**: POST
- **Path**: `whatsapp-message`
- **Response Mode**: `responseNode`
- **Authentication**: None (Meta validará con signature)

**Webhook URL generada**:
```
https://exequiel999.app.n8n.cloud/webhook/whatsapp-message
```

**⚠️ IMPORTANTE**: Esta URL debes configurarla en Meta Dashboard.

---

### Nodo: Extraer Mensaje (Code)

**Código JavaScript**:
```javascript
// Extraer datos del mensaje de WhatsApp
const body = $input.item.json.body || $input.item.json;
const entry = body.entry?.[0]?.changes?.[0]?.value;
const message = entry?.messages?.[0];

if (!message) {
  return { json: { error: 'No message found', body } };
}

return {
  json: {
    from: message.from,
    message: message.text?.body || '',
    messageId: message.id,
    timestamp: new Date().toISOString(),
    type: message.type
  }
};
```

**Expresiones útiles**:
- `$json.body.entry[0].changes[0].value.messages[0].from` - Número de WhatsApp
- `$json.body.entry[0].changes[0].value.messages[0].text.body` - Texto del mensaje

---

### Nodo: Buscar Cliente en Supabase (HTTP Request)

**URL**:
```
{{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/clients
```

**Method**: GET

**Headers**:
```
apikey: {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
Authorization: Bearer {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
```

**Query Parameters**:
```
whatsapp: eq.{{ $json.from }}
select: id,user_id,whatsapp,score_calificacion
```

**Expresiones para usar resultado**:
- `$('Buscar Cliente en Supabase').item.json[0].id` - client_id
- `$('Buscar Cliente en Supabase').item.json[0].user_id` - user_id
- `$('Buscar Cliente en Supabase').item.json[0].score_calificacion` - scoring

---

### Nodo: RAG - Consultar Contexto (HTTP Request)

**URL**:
```
{{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/knowledge_base
```

**Method**: GET

**Headers**: (igual que el nodo anterior)

**Query Parameters**:
```
user_id: eq.{{ $('Buscar Cliente en Supabase').item.json[0]?.user_id || $json.userId }}
activo: eq.true
select: id,contenido,metadata,tipo
limit: 5
```

**Expresiones para usar resultado**:
- `$('RAG - Consultar Contexto').item.json` - Array de conocimiento
- `JSON.stringify($('RAG - Consultar Contexto').item.json)` - Para incluir en prompt

---

### Nodo: Generar Respuesta (OpenAI)

**Model**: `gpt-4o`

**Temperature**: `0.7`

**Max Tokens**: `500`

**System Message**:
```
Eres el Agente Operador de ROGERS IA. Tu objetivo es CERRAR VENTAS, no solo responder preguntas.

Contexto del negocio:
{{ JSON.stringify($('RAG - Consultar Contexto').item.json) }}

Cliente:
- Score: {{ $('Buscar Cliente en Supabase').item.json[0]?.score_calificacion || 50 }}%
- WhatsApp: {{ $json.from }}

IMPORTANTE:
1. Responde en español argentino (usá 'vos')
2. Sé profesional pero cercano
3. NO solo respondas preguntas - CERRÁ VENTAS
4. Si detectás intención de compra, presioná para el cierre
5. ROGERS IA genera Unidades de Valor (ventas, turnos, señas)
6. Si el cliente dice 'hablar con humano', mencioná que se creará un handoff
```

**User Message**:
```
Mensaje del cliente: {{ $json.message }}

Generá una respuesta que cierre la venta, no solo que responda la pregunta.
```

**Expresiones para usar respuesta**:
- `$('Generar Respuesta (OpenAI)').item.json.response` - Respuesta generada
- `$('Generar Respuesta (OpenAI)').item.json.text` - Alternativa si response no existe

---

### Nodo: Detectar Handoff (Code)

**Código JavaScript**:
```javascript
// Detectar si requiere handoff
const message = ($json.message || '').toLowerCase();
const requiresHandoff = 
  message.includes('hablar con humano') ||
  message.includes('quiero hablar con alguien') ||
  message.includes('atencion humana') ||
  message.includes('operador') ||
  message.includes('frustrado') ||
  message.includes('no funciona');

return {
  json: {
    requiresHandoff,
    reason: requiresHandoff ? 'solicitud_cliente' : null
  }
};
```

---

### Nodo: Enviar por WhatsApp (HTTP Request)

**URL**:
```
https://graph.facebook.com/v18.0/{{ $env.WHATSAPP_PHONE_NUMBER_ID }}/messages
```

**Method**: POST

**Headers**:
```
Authorization: Bearer {{ $env.WHATSAPP_ACCESS_TOKEN }}
Content-Type: application/json
```

**Body (JSON)**:
```json
{
  "messaging_product": "whatsapp",
  "to": "{{ $json.from }}",
  "type": "text",
  "text": {
    "body": "{{ $('Generar Respuesta (OpenAI)').item.json.response || $('Generar Respuesta (OpenAI)').item.json.text }}"
  }
}
```

**⚠️ IMPORTANTE**: 
- Verifica que `WHATSAPP_PHONE_NUMBER_ID` sea correcto
- Verifica que `WHATSAPP_ACCESS_TOKEN` tenga permisos de envío

---

### Nodo: Registrar en agent_logs (HTTP Request)

**URL**:
```
{{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/agent_logs
```

**Method**: POST

**Headers**:
```
apikey: {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
Authorization: Bearer {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
Content-Type: application/json
Prefer: return=representation
```

**Body (JSON)**:
```json
{
  "user_id": "{{ $('Buscar Cliente en Supabase').item.json[0]?.user_id }}",
  "client_id": "{{ $('Buscar Cliente en Supabase').item.json[0]?.id }}",
  "conversacion_id": "{{ $json.messageId }}",
  "tipo_evento": "mensaje",
  "mensaje_usuario": "{{ $json.message }}",
  "respuesta_agente": "{{ $('Generar Respuesta (OpenAI)').item.json.response || $('Generar Respuesta (OpenAI)').item.json.text }}",
  "metadata": {
    "contextUsed": {{ JSON.stringify($('RAG - Consultar Contexto').item.json) }},
    "requiresHandoff": {{ $('Detectar Handoff').item.json.requiresHandoff }}
  }
}
```

---

### Nodo: Si Scoring > 70% (IF)

**Condition**:
```
{{ $('Buscar Cliente en Supabase').item.json[0]?.score_calificacion || 0 }} > 70
```

**Type**: Number

**Operation**: Larger

---

### Nodo: Generar Link de Pago (HTTP Request)

**URL**:
```
{{ $env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000' }}/api/mercadopago/create-payment
```

**Method**: POST

**Headers**:
```
Content-Type: application/json
```

**Body (JSON)**:
```json
{
  "userId": "{{ $('Buscar Cliente en Supabase').item.json[0]?.user_id }}",
  "clientId": "{{ $('Buscar Cliente en Supabase').item.json[0]?.id }}",
  "monto": 10000,
  "descripcion": "Pago ROGERS IA"
}
```

**Expresiones para usar resultado**:
- `$('Generar Link de Pago').item.json.paymentLink` - Link de pago
- `$('Generar Link de Pago').item.json.link` - Alternativa

---

### Nodo: Enviar Link por WhatsApp (HTTP Request)

**URL**: (igual que "Enviar por WhatsApp")

**Body (JSON)**:
```json
{
  "messaging_product": "whatsapp",
  "to": "{{ $json.from }}",
  "type": "text",
  "text": {
    "body": "🎉 ¡Perfecto! Acá está tu link de pago: {{ $('Generar Link de Pago').item.json.paymentLink || $('Generar Link de Pago').item.json.link }}"
  }
}
```

---

### Nodo: Responder - Éxito (Respond to Webhook)

**Response Body (JSON)**:
```json
{
  "success": true,
  "messageProcessed": true,
  "responseSent": true,
  "paymentLinkGenerated": {{ $('Generar Link de Pago').item ? true : false }}
}
```

---

## 4. Configurar Webhook en Meta Dashboard

1. Ve a [Meta for Developers](https://developers.facebook.com/)
2. Selecciona tu app de WhatsApp Business
3. Ve a **Webhooks** en el menú lateral
4. Haz clic en **Configure**
5. Agrega la URL del webhook:
   ```
   https://exequiel999.app.n8n.cloud/webhook/whatsapp-message
   ```
6. Selecciona el campo `messages`
7. Haz clic en **Verify and Save**
8. Meta enviará un GET request para verificar
9. n8n debe responder con el challenge token

---

## 5. Activar Workflow

1. En n8n, haz clic en el toggle **Active** (esquina superior derecha)
2. El workflow estará activo y listo para recibir mensajes

---

## 🧪 Pruebas

### Prueba 1: Webhook Directo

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

### Prueba 2: Desde WhatsApp Real

1. Envía un mensaje desde WhatsApp a tu número de negocio
2. Verifica en n8n > **Executions** que se ejecutó
3. Revisa cada nodo para ver los datos
4. Verifica que recibiste respuesta en WhatsApp

---

## 🔍 Solución de Problemas

### Error: "No message found"
**Causa**: El formato del webhook no coincide
**Solución**: Verifica que el body tenga la estructura correcta de Meta

### Error: "Supabase connection failed"
**Causa**: Variables de entorno incorrectas
**Solución**: Verifica `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Error: "OpenAI API error"
**Causa**: API Key inválida o sin créditos
**Solución**: Verifica `OPENAI_API_KEY` y créditos en OpenAI

### Error: "WhatsApp API error"
**Causa**: Token o Phone Number ID incorrectos
**Solución**: Verifica `WHATSAPP_ACCESS_TOKEN` y `WHATSAPP_PHONE_NUMBER_ID`

### Error: "Client not found"
**Causa**: Cliente no existe en Supabase
**Solución**: El workflow creará cliente automáticamente, o verifica que el número esté en la BD

---

## 📊 Verificar Ejecuciones

1. Ve a **Executions** en n8n
2. Busca la ejecución más reciente
3. Haz clic para ver detalles
4. Revisa cada nodo:
   - ✅ Verde = Éxito
   - ⚠️ Amarillo = Advertencia
   - ❌ Rojo = Error

---

## 🎯 Expresiones Útiles

### Obtener datos de nodos anteriores:
```
$('Nombre del Nodo').item.json.campo
```

### Usar variables de entorno:
```
{{ $env.NOMBRE_VARIABLE }}
```

### Combinar datos:
```
{{ $json.from }} - {{ $json.message }}
```

### Condicionales:
```
{{ $json.score > 70 ? 'Alto' : 'Bajo' }}
```

---

**Workflow listo para usar** 🚀





