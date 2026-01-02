# 🔧 GUÍA: AGREGAR 5 NODOS FALTANTES AL WORKFLOW DE WHATSAPP

**Workflow:** Procesador de mensajes de WhatsApp - ROGERS IA  
**Nodos a agregar:** 5 nodos críticos  
**Tiempo estimado:** 15-20 minutos

---

## 📋 RESUMEN DE NODOS A AGREGAR

1. **RAG - Consultar Contexto** (HTTP Request)
2. **Registrar en agent_logs** (HTTP Request)
3. **Si Scoring > 70%** (IF)
4. **Generar Link de Pago** (HTTP Request)
5. **Enviar Link por WhatsApp** (HTTP Request)

---

## 🎯 PASO 1: RAG - Consultar Contexto

### **Dónde agregar:**
Después del nodo **"Buscar Cliente en Supabase"**, antes de **"Generar Respuesta (OpenAI)"**

### **Configuración del nodo:**

1. **Agregar nodo:** Arrastra un nodo **"HTTP Request"** desde el panel izquierdo
2. **Renombrar:** Haz doble clic y renómbralo a: `RAG - Consultar Contexto`

3. **Configuración HTTP Request:**

   **Authentication:** None (o Basic si tu Supabase requiere autenticación adicional)

   **Request Method:** `GET`

   **URL:**
   ```
   {{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/knowledge_base
   ```

   **Specify Query Parameters:** ✅ Activado

   **Query Parameters:**
   ```
   user_id: eq.{{ $('Buscar Cliente en Supabase').item.json[0]?.user_id }}
   activo: eq.true
   select: id,contenido,metadata,tipo
   limit: 5
   ```

   **Specify Headers:** ✅ Activado

   **Headers:**
   ```
   apikey: {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
   Authorization: Bearer {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
   ```

   **Options:**
   - ✅ Ignore SSL Issues: `false` (o `true` si estás en desarrollo)
   - Response Format: `JSON`

4. **Conectar:**
   - **Entrada:** Conectar desde la salida de **"Buscar Cliente en Supabase"**
   - **Salida:** Conectar a **"Generar Respuesta (OpenAI)"** (modificar el prompt para incluir el contexto)

5. **Modificar nodo "Generar Respuesta (OpenAI)":**
   - Edita el **System Message** o **User Message** para incluir:
   ```
   Contexto del negocio del usuario:
   {{ JSON.stringify($('RAG - Consultar Contexto').item.json) }}
   
   Usa este contexto para personalizar tu respuesta.
   ```

---

## 🎯 PASO 2: Registrar en agent_logs

### **Dónde agregar:**
Después del nodo **"Enviar por WhatsApp"**, antes del nodo final de respuesta

### **Configuración del nodo:**

1. **Agregar nodo:** Arrastra un nodo **"HTTP Request"**
2. **Renombrar:** `Registrar en agent_logs`

3. **Configuración HTTP Request:**

   **Request Method:** `POST`

   **URL:**
   ```
   {{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/agent_logs
   ```

   **Specify Headers:** ✅ Activado

   **Headers:**
   ```
   apikey: {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
   Authorization: Bearer {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
   Content-Type: application/json
   Prefer: return=representation
   ```

   **Specify Body:** ✅ Activado

   **Body Content Type:** `JSON`

   **Body:**
   ```json
   {
     "user_id": "{{ $('Buscar Cliente en Supabase').item.json[0]?.user_id }}",
     "client_id": "{{ $('Buscar Cliente en Supabase').item.json[0]?.id }}",
     "conversacion_id": "{{ $json.messageId || $('Extraer Mensaje').item.json.messageId }}",
     "tipo_evento": "mensaje",
     "mensaje_usuario": "{{ $json.message || $('Extraer Mensaje').item.json.message }}",
     "respuesta_agente": "{{ $('Generar Respuesta (OpenAI)').item.json.response || $('Generar Respuesta (OpenAI)').item.json.choices[0].message.content }}",
     "metadata": {
       "contextUsed": "{{ JSON.stringify($('RAG - Consultar Contexto').item.json) }}",
       "requiresHandoff": "{{ $('Detectar Handoff').item.json.requiresHandoff || false }}",
       "whatsappMessageId": "{{ $json.messageId }}",
       "timestamp": "{{ $now }}"
     }
   }
   ```

   **Options:**
   - Response Format: `JSON`

4. **Conectar:**
   - **Entrada:** Conectar desde la salida de **"Enviar por WhatsApp"**
   - **Salida:** Conectar al nodo final de respuesta (o al siguiente paso)

---

## 🎯 PASO 3: Si Scoring > 70%

### **Dónde agregar:**
Después del nodo **"Registrar en agent_logs"**, antes del nodo final

### **Configuración del nodo:**

1. **Agregar nodo:** Arrastra un nodo **"IF"**
2. **Renombrar:** `Si Scoring > 70%`

3. **Configuración IF:**

   **Condition Type:** `Number`

   **Value 1:**
   ```
   {{ $('Buscar Cliente en Supabase').item.json[0]?.score_calificacion || 0 }}
   ```

   **Operation:** `Larger`

   **Value 2:**
   ```
   70
   ```

   **Options:**
   - ✅ Combine: `All` (si tienes múltiples condiciones)

4. **Conectar:**
   - **Entrada:** Conectar desde la salida de **"Registrar en agent_logs"**
   - **Salida TRUE:** Conectar a **"Generar Link de Pago"** (siguiente paso)
   - **Salida FALSE:** Conectar al nodo final de respuesta

---

## 🎯 PASO 4: Generar Link de Pago

### **Dónde agregar:**
En la rama **TRUE** del nodo **"Si Scoring > 70%"**

### **Configuración del nodo:**

1. **Agregar nodo:** Arrastra un nodo **"HTTP Request"**
2. **Renombrar:** `Generar Link de Pago`

3. **Configuración HTTP Request:**

   **Request Method:** `POST`

   **URL:**
   ```
   {{ $env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000' }}/api/mercadopago/create-payment
   ```

   **Specify Headers:** ✅ Activado

   **Headers:**
   ```
   Content-Type: application/json
   ```

   **Specify Body:** ✅ Activado

   **Body Content Type:** `JSON`

   **Body:**
   ```json
   {
     "userId": "{{ $('Buscar Cliente en Supabase').item.json[0]?.user_id }}",
     "clientId": "{{ $('Buscar Cliente en Supabase').item.json[0]?.id }}",
     "monto": 10000,
     "descripcion": "Pago ROGERS IA - Servicio Premium",
     "metadata": {
       "whatsappMessageId": "{{ $json.messageId }}",
       "scoring": "{{ $('Buscar Cliente en Supabase').item.json[0]?.score_calificacion }}",
       "autoGenerated": true
     }
   }
   ```

   **Options:**
   - Response Format: `JSON`
   - ✅ Ignore SSL Issues: `true` (solo en desarrollo)

4. **Conectar:**
   - **Entrada:** Conectar desde la salida **TRUE** de **"Si Scoring > 70%"**
   - **Salida:** Conectar a **"Enviar Link por WhatsApp"** (siguiente paso)

---

## 🎯 PASO 5: Enviar Link por WhatsApp

### **Dónde agregar:**
Después del nodo **"Generar Link de Pago"**

### **Configuración del nodo:**

1. **Agregar nodo:** Arrastra un nodo **"HTTP Request"**
2. **Renombrar:** `Enviar Link por WhatsApp`

3. **Configuración HTTP Request:**

   **Request Method:** `POST`

   **URL:**
   ```
   https://graph.facebook.com/v18.0/{{ $env.WHATSAPP_PHONE_NUMBER_ID }}/messages
   ```

   **Specify Headers:** ✅ Activado

   **Headers:**
   ```
   Authorization: Bearer {{ $env.WHATSAPP_ACCESS_TOKEN }}
   Content-Type: application/json
   ```

   **Specify Body:** ✅ Activado

   **Body Content Type:** `JSON`

   **Body:**
   ```json
   {
     "messaging_product": "whatsapp",
     "to": "{{ $('Extraer Mensaje').item.json.from || $json.from }}",
     "type": "text",
     "text": {
       "body": "🎉 ¡Perfecto! Detectamos que estás muy interesado. Acá está tu link de pago:\n\n{{ $('Generar Link de Pago').item.json.paymentLink || $('Generar Link de Pago').item.json.link || $('Generar Link de Pago').item.json.init_point }}\n\n¡Gracias por confiar en ROGERS IA! 🚀"
     }
   }
   ```

   **Options:**
   - Response Format: `JSON`

4. **Conectar:**
   - **Entrada:** Conectar desde la salida de **"Generar Link de Pago"**
   - **Salida:** Conectar al nodo final de respuesta (o a otro nodo de registro si lo necesitas)

---

## 📊 DIAGRAMA DE FLUJO COMPLETO

```
[Webhook - WhatsApp]
        ↓
[Extraer Mensaje]
        ↓
[Buscar Cliente en Supabase]
        ↓
[RAG - Consultar Contexto] ← NUEVO NODO 1
        ↓
[Generar Respuesta (OpenAI)]
        ↓
[Detectar Handoff]
        ↓
[Enviar por WhatsApp]
        ↓
[Registrar en agent_logs] ← NUEVO NODO 2
        ↓
[Si Scoring > 70%] ← NUEVO NODO 3
        ├─ TRUE → [Generar Link de Pago] ← NUEVO NODO 4
        │              ↓
        │    [Enviar Link por WhatsApp] ← NUEVO NODO 5
        │              ↓
        └─ FALSE → [Responder - Éxito]
```

---

## ✅ CHECKLIST DE VERIFICACIÓN

### **Nodo 1: RAG - Consultar Contexto**
- [ ] Nodo agregado después de "Buscar Cliente en Supabase"
- [ ] URL configurada con `$env.NEXT_PUBLIC_SUPABASE_URL`
- [ ] Headers con `apikey` y `Authorization`
- [ ] Query parameters con `user_id`, `activo`, `select`, `limit`
- [ ] Conectado a "Generar Respuesta (OpenAI)"
- [ ] Prompt de OpenAI modificado para incluir contexto

### **Nodo 2: Registrar en agent_logs**
- [ ] Nodo agregado después de "Enviar por WhatsApp"
- [ ] URL configurada con `/rest/v1/agent_logs`
- [ ] Headers con autenticación de Supabase
- [ ] Body con `user_id`, `client_id`, `conversacion_id`, `tipo_evento`, `mensaje_usuario`, `respuesta_agente`, `metadata`
- [ ] Conectado correctamente al flujo

### **Nodo 3: Si Scoring > 70%**
- [ ] Nodo IF agregado después de "Registrar en agent_logs"
- [ ] Condición: `score_calificacion > 70`
- [ ] Salida TRUE conectada a "Generar Link de Pago"
- [ ] Salida FALSE conectada al nodo final

### **Nodo 4: Generar Link de Pago**
- [ ] Nodo agregado en rama TRUE de "Si Scoring > 70%"
- [ ] URL configurada con `/api/mercadopago/create-payment`
- [ ] Body con `userId`, `clientId`, `monto`, `descripcion`, `metadata`
- [ ] Conectado a "Enviar Link por WhatsApp"

### **Nodo 5: Enviar Link por WhatsApp**
- [ ] Nodo agregado después de "Generar Link de Pago"
- [ ] URL configurada con WhatsApp Graph API
- [ ] Headers con `Authorization: Bearer $env.WHATSAPP_ACCESS_TOKEN`
- [ ] Body con `messaging_product`, `to`, `type`, `text.body`
- [ ] Link extraído correctamente de la respuesta anterior
- [ ] Conectado al nodo final

---

## 🔧 VARIABLES DE ENTORNO NECESARIAS

Asegúrate de tener estas variables configuradas en n8n:

```
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
NEXT_PUBLIC_APP_URL=https://tu-app.vercel.app (o http://localhost:3000)
WHATSAPP_PHONE_NUMBER_ID=tu-phone-number-id
WHATSAPP_ACCESS_TOKEN=tu-access-token
```

**Para configurar variables en n8n:**
1. Ve a **Settings** → **Variables**
2. Agrega cada variable con su valor
3. Usa `{{ $env.NOMBRE_VARIABLE }}` en los nodos

---

## 🧪 PRUEBAS RECOMENDADAS

### **Test 1: RAG - Consultar Contexto**
1. Ejecuta el workflow manualmente
2. Verifica que el nodo devuelva datos de `knowledge_base`
3. Revisa que el contexto se incluya en la respuesta de OpenAI

### **Test 2: Registrar en agent_logs**
1. Ejecuta el workflow
2. Verifica en Supabase que se haya creado un registro en `agent_logs`
3. Revisa que los campos estén completos

### **Test 3: Si Scoring > 70%**
1. Crea un cliente de prueba con `score_calificacion = 75`
2. Ejecuta el workflow
3. Verifica que la rama TRUE se active
4. Crea otro cliente con `score_calificacion = 50`
5. Verifica que la rama FALSE se active

### **Test 4: Generar Link de Pago**
1. Ejecuta el workflow con scoring > 70%
2. Verifica que se genere el link de pago
3. Revisa que el link incluya la comisión de Mercado Pago (3.5% restado)

### **Test 5: Enviar Link por WhatsApp**
1. Ejecuta el workflow completo
2. Verifica que el mensaje llegue por WhatsApp
3. Revisa que el link sea válido y funcional

---

## 🚨 SOLUCIÓN DE PROBLEMAS COMUNES

### **Error: "Cannot read property 'user_id' of undefined"**
- **Causa:** El nodo "Buscar Cliente en Supabase" no encontró el cliente
- **Solución:** Agrega un nodo IF antes para verificar que el cliente existe

### **Error: "RAG - Consultar Contexto" devuelve array vacío**
- **Causa:** No hay registros en `knowledge_base` para ese `user_id`
- **Solución:** Verifica que existan registros en Supabase o ajusta la query

### **Error: "agent_logs" rechaza el POST**
- **Causa:** Campos requeridos faltantes o formato incorrecto
- **Solución:** Verifica el schema de `agent_logs` en Supabase y ajusta el body

### **Error: "Generar Link de Pago" falla**
- **Causa:** La API de Mercado Pago no está configurada o el endpoint no existe
- **Solución:** Verifica que `/api/mercadopago/create-payment` esté implementado en tu app

### **Error: "Enviar Link por WhatsApp" falla**
- **Causa:** Token de WhatsApp inválido o número de teléfono incorrecto
- **Solución:** Verifica `WHATSAPP_ACCESS_TOKEN` y `WHATSAPP_PHONE_NUMBER_ID`

---

## 📝 NOTAS ADICIONALES

1. **Expresiones n8n:** Todas las expresiones usan la sintaxis `{{ }}` de n8n
2. **Referencias a nodos:** Usa `$('Nombre del Nodo').item.json` para acceder a datos de otros nodos
3. **Manejo de errores:** Considera agregar nodos "On Error" para cada HTTP Request
4. **Logging:** Usa `console.log()` en nodos Code para debuggear
5. **Testing:** Prueba cada nodo individualmente antes de conectar todo el flujo

---

## 🎯 SIGUIENTE PASO

Una vez completados estos 5 nodos, el workflow de WhatsApp estará completo y podrás:
- ✅ Personalizar respuestas con contexto del negocio (RAG)
- ✅ Registrar todas las conversaciones (auditoría)
- ✅ Generar links de pago automáticamente cuando el scoring > 70%
- ✅ Enviar links por WhatsApp sin intervención manual

**¿Necesitas ayuda con algún nodo específico?** Indica cuál y te paso la configuración exacta.





