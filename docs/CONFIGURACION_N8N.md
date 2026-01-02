# 🔗 Configuración de n8n - ROGERS IA

## 📋 Resumen

n8n actúa como el **"Capataz"** que orquesta las acciones proactivas de ROGERS IA. Este documento explica cómo conectar tu instancia de n8n con el sistema.

---

## 🚀 Configuración Rápida

### 1. Acceder a la Configuración

1. Abre el dashboard: `http://localhost:3000/dashboard/configuracion/n8n`
2. Ingresa tu URL de API de n8n
3. (Opcional) Ingresa tu API Key si está configurada
4. Haz click en "Probar Conexión"
5. Si la conexión es exitosa, guarda la configuración

### 2. Variables de Entorno

Alternativamente, configura las variables de entorno:

```bash
# .env.local
N8N_API_URL=http://localhost:5678
N8N_API_KEY=tu_api_key_opcional
```

---

## 🔧 Configuración de n8n

### URL de API

- **Local**: `http://localhost:5678`
- **Cloud**: `https://tu-instancia.n8n.cloud`
- **Self-hosted**: `https://tu-dominio.com`

### API Key (Opcional)

Si tu instancia de n8n tiene API Key habilitada:

1. Ve a Settings → API
2. Genera una nueva API Key
3. Cópiala y pégala en la configuración

---

## 📡 Webhook Endpoint

ROGERS IA expone un endpoint webhook para recibir triggers desde n8n:

**URL**: `https://tu-dominio.com/api/webhooks/n8n`  
**Método**: `POST`

### Formato del Payload

```json
{
  "triggerType": "whatsapp | cron | payment | compliance",
  "data": {
    // Datos específicos del trigger
  }
}
```

---

## 🔄 Workflows Predefinidos

### 1. whatsapp-message-received

**Trigger**: Mensaje de WhatsApp recibido  
**Acción**: Procesa mensaje y responde usando RAG

**Configuración en n8n**:
1. Crea un workflow con Webhook trigger
2. Configura el webhook para apuntar a: `https://tu-dominio.com/api/webhooks/whatsapp`
3. El sistema procesará automáticamente

### 2. weekly-roi-report

**Trigger**: Cron (Lunes 9 AM)  
**Acción**: Genera reporte de ROI semanal

**Configuración en n8n**:
1. Crea un workflow con Cron trigger
2. Configura: `0 9 * * 1` (Lunes 9 AM)
3. Agrega un nodo HTTP Request que llame a: `https://tu-dominio.com/api/webhooks/n8n`
4. Body:
```json
{
  "triggerType": "cron",
  "data": {
    "workflowId": "weekly-roi-report"
  }
}
```

### 3. kill-criteria-daily

**Trigger**: Cron (Diario a medianoche)  
**Acción**: Valida Kill Criteria y descarta leads muertos

**Configuración en n8n**:
1. Crea un workflow con Cron trigger
2. Configura: `0 0 * * *` (Diario a medianoche)
3. Agrega un nodo HTTP Request que llame a: `https://tu-dominio.com/api/webhooks/n8n`
4. Body:
```json
{
  "triggerType": "cron",
  "data": {
    "workflowId": "kill-criteria-daily"
  }
}
```

### 4. dfe-weekly-check

**Trigger**: Cron (Lunes 10 AM)  
**Acción**: Verifica DFE y envía alertas

**Configuración en n8n**:
1. Crea un workflow con Cron trigger
2. Configura: `0 10 * * 1` (Lunes 10 AM)
3. Agrega un nodo HTTP Request que llame a: `https://tu-dominio.com/api/webhooks/n8n`
4. Body:
```json
{
  "triggerType": "compliance",
  "data": {
    "workflowId": "dfe-weekly-check",
    "userId": "user-id-opcional"
  }
}
```

### 5. payment-intent-detected

**Trigger**: Webhook (cuando se detecta intención de pago)  
**Acción**: Genera link de pago automáticamente

**Configuración en n8n**:
1. Crea un workflow con Webhook trigger
2. Configura el webhook para recibir datos de intención de pago
3. Agrega un nodo HTTP Request que llame a: `https://tu-dominio.com/api/webhooks/n8n`
4. Body:
```json
{
  "triggerType": "payment",
  "data": {
    "workflowId": "payment-intent-detected",
    "userId": "user-id",
    "clientId": "client-id",
    "intent": "compra",
    "confidence": 0.8,
    "monto": 10000,
    "descripcion": "Pago ROGERS IA",
    "tipo": "seña",
    "clientWhatsApp": "+5491112345678"
  }
}
```

---

## 🧪 Probar Conexión

### Desde el Dashboard

1. Ve a `/dashboard/configuracion/n8n`
2. Ingresa tu URL y API Key
3. Haz click en "Probar Conexión"
4. Verás el estado de la conexión

### Desde la API

```bash
curl -X POST http://localhost:3000/api/n8n/test \
  -H "Content-Type: application/json" \
  -d '{
    "apiUrl": "http://localhost:5678",
    "apiKey": "tu-api-key"
  }'
```

---

## 🔐 Seguridad

### Recomendaciones

1. **Usa HTTPS** en producción
2. **Configura API Key** si tu instancia lo soporta
3. **Valida webhooks** con firma si es posible
4. **Restringe IPs** si n8n está en la misma red

---

## 🐛 Troubleshooting

### Error: "No se pudo conectar con n8n"

**Causas posibles**:
- URL incorrecta
- n8n no está corriendo
- Firewall bloqueando conexión
- CORS no configurado

**Solución**:
1. Verifica que n8n esté corriendo
2. Prueba acceder a la URL en el navegador
3. Verifica configuración de CORS en n8n

### Error: "API Key inválida"

**Causas posibles**:
- API Key incorrecta
- API Key no configurada en n8n

**Solución**:
1. Verifica que la API Key esté correcta
2. Si no usas API Key, déjala vacía

### Error: "Workflows no encontrados"

**Causas posibles**:
- No hay workflows creados
- Permisos insuficientes

**Solución**:
1. Crea workflows en n8n
2. Verifica permisos de la API Key

---

## 💻 Código JavaScript para n8n

### Procesar Respuesta de IA para Mercado Pago

Si necesitas procesar respuestas de IA y prepararlas para Mercado Pago, usa este código en un nodo **"Code"** de n8n:

**Archivo**: `docs/n8n-code-process-ai-response.js`

**Cómo usar**:
1. En tu workflow de n8n, agrega un nodo **"Code"**
2. Copia el código de `docs/n8n-code-process-ai-response.js`
3. Pégalo en el editor de código del nodo
4. El código procesará la respuesta de IA y extraerá:
   - `response`: La respuesta del agente
   - `hasPurchaseIntent`: Si hay intención de compra
   - `productName`: Nombre del producto
   - `amount`: Monto a cobrar

**⚠️ IMPORTANTE**: Este código es **JavaScript para n8n**, NO se ejecuta en PowerShell. Debe ir dentro de un nodo Code de n8n.

---

## 📚 Recursos Adicionales

- [Documentación oficial de n8n](https://docs.n8n.io/)
- [API de n8n](https://docs.n8n.io/api/)
- [Webhooks en n8n](https://docs.n8n.io/workflows/webhooks/)
- [Nodo Code en n8n](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.code/)

---

**Todo listo**: 2024  
**Estado**: ✅ CONFIGURACIÓN COMPLETA

