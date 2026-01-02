# 📝 Expresiones Útiles para n8n

## 🔗 Referenciar Datos de Nodos Anteriores

### Sintaxis Básica
```
$('Nombre del Nodo').item.json.campo
```

### Ejemplos Reales

#### Obtener número de WhatsApp
```
{{ $json.from }}
```

#### Obtener mensaje
```
{{ $json.message }}
```

#### Obtener client_id de nodo anterior
```
{{ $('Buscar Cliente en Supabase').item.json[0].id }}
```

#### Obtener user_id
```
{{ $('Buscar Cliente en Supabase').item.json[0].user_id }}
```

#### Obtener scoring
```
{{ $('Buscar Cliente en Supabase').item.json[0].score_calificacion }}
```

#### Obtener respuesta de OpenAI
```
{{ $('Generar Respuesta (OpenAI)').item.json.response || $('Generar Respuesta (OpenAI)').item.json.text }}
```

#### Obtener link de pago
```
{{ $('Generar Link de Pago').item.json.paymentLink || $('Generar Link de Pago').item.json.link }}
```

---

## 🔄 Variables de Entorno

### Sintaxis
```
{{ $env.NOMBRE_VARIABLE }}
```

### Ejemplos
```
{{ $env.NEXT_PUBLIC_SUPABASE_URL }}
{{ $env.OPENAI_API_KEY }}
{{ $env.WHATSAPP_ACCESS_TOKEN }}
```

---

## 🧮 Operaciones y Condicionales

### Comparaciones
```
{{ $json.score > 70 }}
{{ $json.score >= 70 }}
{{ $json.score < 50 }}
{{ $json.score <= 50 }}
{{ $json.score === 70 }}
{{ $json.score !== 0 }}
```

### Condicionales (Ternarios)
```
{{ $json.score > 70 ? 'Alto' : 'Bajo' }}
{{ $json.requiresHandoff ? 'Sí' : 'No' }}
```

### Operaciones Lógicas
```
{{ $json.score > 70 && $json.confidence > 0.7 }}
{{ $json.requiresHandoff || $json.error }}
```

---

## 📦 JSON y Arrays

### Convertir a JSON String
```
{{ JSON.stringify($json) }}
```

### Acceder a Array
```
{{ $json.items[0] }}
{{ $json.items[0].id }}
```

### Filtrar Array (en Code Node)
```javascript
const items = $json.items;
const filtered = items.filter(item => item.score > 70);
return { json: { filtered } };
```

---

## 🔤 Manipulación de Strings

### Concatenar
```
{{ $json.from + ' - ' + $json.message }}
```

### Mayúsculas/Minúsculas
```javascript
// En Code Node
const message = ($json.message || '').toLowerCase();
return { json: { message } };
```

### Incluir/Contiene
```javascript
const message = ($json.message || '').toLowerCase();
const hasKeyword = message.includes('precio');
return { json: { hasKeyword } };
```

---

## 📅 Fechas y Timestamps

### Timestamp Actual
```javascript
// En Code Node
return { json: { timestamp: new Date().toISOString() } };
```

### Formatear Fecha
```javascript
const date = new Date();
const formatted = date.toLocaleDateString('es-AR');
return { json: { formatted } };
```

---

## 🔍 Búsquedas en Supabase

### Query Simple
```
whatsapp: eq.{{ $json.from }}
```

### Query Múltiple (OR)
```
whatsapp: eq.{{ $json.from }},telefono: eq.{{ $json.from }}
```

### Select Específico
```
select: id,user_id,whatsapp,score_calificacion
```

### Filtrar y Limitar
```
user_id: eq.{{ $json.userId }}
activo: eq.true
limit: 5
```

---

## 📤 Envío a WhatsApp API

### URL Completa
```
https://graph.facebook.com/v18.0/{{ $env.WHATSAPP_PHONE_NUMBER_ID }}/messages
```

### Headers
```
Authorization: Bearer {{ $env.WHATSAPP_ACCESS_TOKEN }}
Content-Type: application/json
```

### Body JSON
```json
{
  "messaging_product": "whatsapp",
  "to": "{{ $json.from }}",
  "type": "text",
  "text": {
    "body": "{{ $json.response }}"
  }
}
```

---

## 💾 Insertar en Supabase

### URL
```
{{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/agent_logs
```

### Headers
```
apikey: {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
Authorization: Bearer {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
Content-Type: application/json
Prefer: return=representation
```

### Body JSON
```json
{
  "user_id": "{{ $json.userId }}",
  "client_id": "{{ $json.clientId }}",
  "tipo_evento": "mensaje",
  "mensaje_usuario": "{{ $json.message }}",
  "respuesta_agente": "{{ $json.response }}",
  "metadata": {
    "contextUsed": {{ JSON.stringify($json.context) }},
    "requiresHandoff": {{ $json.requiresHandoff }}
  }
}
```

---

## 🧪 Debugging

### Ver Datos Completos (en Code Node)
```javascript
console.log('Datos completos:', JSON.stringify($input.all(), null, 2));
return $input.all();
```

### Ver Datos de Nodo Específico
```javascript
const clientData = $('Buscar Cliente en Supabase').item.json;
console.log('Cliente:', JSON.stringify(clientData, null, 2));
return { json: { clientData } };
```

---

## ⚠️ Manejo de Errores

### Verificar si existe
```
{{ $json.items?.[0]?.id || 'No encontrado' }}
```

### Valores por defecto
```
{{ $json.score || 0 }}
{{ $json.message || 'Sin mensaje' }}
```

### Try-Catch en Code Node
```javascript
try {
  const result = $json.data;
  return { json: { success: true, result } };
} catch (error) {
  return { json: { success: false, error: error.message } };
}
```

---

## 🎯 Ejemplos Completos

### Extraer y Validar Mensaje
```javascript
const body = $input.item.json.body || $input.item.json;
const entry = body.entry?.[0]?.changes?.[0]?.value;
const message = entry?.messages?.[0];

if (!message || message.type !== 'text') {
  return { json: { error: 'Invalid message', valid: false } };
}

return {
  json: {
    from: message.from,
    message: message.text?.body || '',
    messageId: message.id,
    valid: true
  }
};
```

### Detectar Intención de Pago
```javascript
const message = ($json.message || '').toLowerCase();
const paymentKeywords = ['pagar', 'precio', 'costo', 'comprar', 'quiero'];
const hasIntent = paymentKeywords.some(keyword => message.includes(keyword));

return {
  json: {
    hasIntent,
    confidence: hasIntent ? 0.8 : 0.2
  }
};
```

### Combinar Datos de Múltiples Nodos
```javascript
const client = $('Buscar Cliente en Supabase').item.json[0];
const context = $('RAG - Consultar Contexto').item.json;
const response = $('Generar Respuesta (OpenAI)').item.json.response;

return {
  json: {
    clientId: client?.id,
    userId: client?.user_id,
    score: client?.score_calificacion,
    contextItems: context?.length || 0,
    responseLength: response?.length || 0
  }
};
```

---

**Estas expresiones te ayudarán a configurar el workflow correctamente** 🚀





