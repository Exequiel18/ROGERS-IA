# 💳 Prompt para Workflow: Payment Link Generator

## 🎯 Prompt para n8n AI Workflow Builder

Copia y pega este prompt completo en el **AI Workflow Builder** de n8n:

---

```
Crea un workflow de n8n llamado "Payment Link Generator - ROGERS IA" que genere links de pago automáticamente cuando se detecta intención de compra alta.

El workflow debe comenzar con un nodo Webhook (POST) en el path "payment-intent" que reciba datos de intención de pago.

Luego debe:

1. **Extraer datos del webhook**: Usa un nodo Code para extraer:
   - userId (o user_id)
   - clientId (o client_id)
   - scoring (o score_calificacion, default: 0)
   - intent (default: 'compra')
   - confidence (default: 0.7)
   - monto (o amount, default: 10000)
   - descripcion (o description, default: 'Pago ROGERS IA')
   - metadata (objeto opcional)

2. **Verificar Scoring e Intención**: Usa un nodo IF con dos condiciones:
   - scoring >= 70
   - confidence >= 0.7
   - Combinator: AND (ambas deben ser true)

3. **Si scoring >= 70 y confidence >= 0.7**:
   a. **Generar Link Mercado Pago**: HTTP Request POST a:
      - URL: {{ $env.NEXT_PUBLIC_APP_URL }}/api/mercadopago/create-payment
      - Body: { userId, amount, description, clientId, metadata }
      - Headers: Content-Type: application/json
   
   b. **Enviar Link por WhatsApp**: HTTP Request POST a:
      - URL: https://graph.facebook.com/v18.0/{{ $env.WHATSAPP_PHONE_NUMBER_ID }}/messages
      - Headers: Authorization: Bearer {{ $env.WHATSAPP_ACCESS_TOKEN }}
      - Body: { messaging_product: "whatsapp", to: [whatsapp del cliente], type: "text", text: { body: "🎉 Link de pago: [link]" } }
   
   c. **Registrar Pago en BD**: HTTP Request POST a:
      - URL: {{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/valor_tracking
      - Headers: apikey, Authorization (Bearer token)
      - Body: { user_id, client_id, tipo: "seña", monto, moneda: "ARS", metodo_pago: "mercadopago", mercado_pago_preference_id, link_pago, estado: "pendiente", metadata }
   
   d. **Responder - Éxito**: Respond to Webhook con JSON:
      { success: true, paymentLinkGenerated: true, paymentLink: "[link]", preferenceId: "[id]", whatsappSent: true, registered: true }

4. **Si scoring < 70 o confidence < 0.7**:
   - **Responder - Rechazado**: Respond to Webhook con JSON:
     { success: false, paymentLinkGenerated: false, reason: "Scoring insuficiente", scoring: [valor], confidence: [valor] }

IMPORTANTE:
- El monto debe restar automáticamente la comisión de Mercado Pago (3.5%) antes de generar el link
- El link se envía automáticamente por WhatsApp si el scoring es >= 70%
- Todo se registra en valor_tracking para tracking de Unidades de Valor
- El workflow debe validar que scoring >= 70 y confidence >= 0.7 antes de generar el link
```

---

## 📋 Configuración Manual (Si prefieres importar JSON)

Si prefieres importar el JSON directamente:

1. **Abre n8n**: `https://exequiel999.app.n8n.cloud`
2. **Workflows** → **"+"** → **"Create Workflow"**
3. **"⋯"** → **"Import from File"**
4. **Selecciona**: `docs/n8n-workflows/payment-link-generator-workflow.json`
5. **Activa el workflow**: Toggle ON

---

## 🔧 Variables de Entorno Necesarias

En n8n → Settings → Environments:

```
NEXT_PUBLIC_APP_URL=https://tu-app.vercel.app
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
WHATSAPP_PHONE_NUMBER_ID=tu_phone_number_id
WHATSAPP_ACCESS_TOKEN=tu_access_token
```

---

## 🧪 Probar el Workflow

```bash
curl -X POST https://exequiel999.app.n8n.cloud/webhook/payment-intent \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "uuid-del-usuario",
    "clientId": "uuid-del-cliente",
    "scoring": 75,
    "confidence": 0.8,
    "monto": 10000,
    "descripcion": "Pago ROGERS IA - Servicio Premium",
    "metadata": {
      "whatsapp": "5491123456789"
    }
  }'
```

**Resultado esperado**: Link de pago generado y enviado por WhatsApp ✅

---

## 📊 Flujo Completo

```
Webhook (Payment Intent)
    ↓
Extraer Datos
    ↓
Verificar Scoring >= 70 && Confidence >= 0.7
    ├─ TRUE → Generar Link MP → Enviar WhatsApp → Registrar BD → ✅ Éxito
    └─ FALSE → ❌ Rechazado (scoring insuficiente)
```

---

**Workflow listo para importar y usar** 🚀





