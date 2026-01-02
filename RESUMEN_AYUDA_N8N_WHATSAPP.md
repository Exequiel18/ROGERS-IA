# ✅ Ayuda Completa: Workflow WhatsApp en n8n

## 🎯 Lo que Tienes Disponible

He creado una guía completa para configurar el workflow de WhatsApp en n8n. Aquí está todo lo que necesitas:

---

## 📚 Documentación Creada

### 1. Guía de Configuración Completa
**Archivo**: `docs/GUIA_CONFIGURACION_WHATSAPP_N8N.md`

**Contiene**:
- ✅ Configuración paso a paso de cada nodo
- ✅ Expresiones exactas para copiar/pegar
- ✅ Headers y body de cada HTTP Request
- ✅ Código JavaScript para nodos Code
- ✅ Solución de problemas comunes

### 2. Expresiones Útiles
**Archivo**: `docs/EXPRESIONES_N8N_UTILES.md`

**Contiene**:
- ✅ Cómo referenciar datos de nodos anteriores
- ✅ Variables de entorno
- ✅ Operaciones y condicionales
- ✅ Manipulación de strings
- ✅ Ejemplos completos de código

### 3. Workflow JSON
**Archivo**: `docs/n8n-workflows/whatsapp-message-processor-workflow.json`

**Contiene**:
- ✅ Estructura completa del workflow
- ✅ Todos los nodos configurados
- ✅ Conexiones entre nodos
- ✅ Listo para importar

### 4. Prompt para AI Builder
**Archivo**: `docs/PROMPT_WORKFLOW_WHATSAPP.md`

**Contiene**:
- ✅ Prompt completo para n8n AI Workflow Builder
- ✅ Instrucciones detalladas
- ✅ Flujo visual del workflow

### 5. Script de Prueba
**Archivo**: `scripts/test-whatsapp-workflow.ts`

**Comando**: `npm run test:whatsapp-workflow`

**Función**: Prueba el workflow enviando un mensaje simulado

---

## 🚀 Cómo Empezar

### Paso 1: Importar Workflow

**Opción A - Importar JSON** (Más Rápido):
1. Abre n8n: https://exequiel999.app.n8n.cloud
2. Ve a **Workflows** > **Import from File**
3. Selecciona: `docs/n8n-workflows/whatsapp-message-processor-workflow.json`
4. ✅ Workflow importado

**Opción B - AI Builder**:
1. Abre n8n
2. **New Workflow** > **AI Workflow Builder**
3. Copia prompt de: `docs/PROMPT_WORKFLOW_WHATSAPP.md`
4. Pega y genera automáticamente

### Paso 2: Configurar Variables

Ve a **Settings** > **Environment Variables** y agrega:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
OPENAI_API_KEY=sk-tu_key
WHATSAPP_ACCESS_TOKEN=tu_token
WHATSAPP_PHONE_NUMBER_ID=123456789
NEXT_PUBLIC_APP_URL=https://tu-app.vercel.app
```

### Paso 3: Revisar Nodos

Abre cada nodo y verifica:
- ✅ URLs correctas
- ✅ Headers configurados
- ✅ Expresiones funcionando
- ✅ Body JSON correcto

**Guía detallada**: `docs/GUIA_CONFIGURACION_WHATSAPP_N8N.md`

### Paso 4: Configurar Webhook en Meta

1. Ve a [Meta for Developers](https://developers.facebook.com/)
2. Selecciona tu app de WhatsApp
3. **Webhooks** > **Configure**
4. URL: `https://exequiel999.app.n8n.cloud/webhook/whatsapp-message`
5. Campo: `messages`
6. **Verify and Save**

### Paso 5: Activar y Probar

1. Activa el workflow en n8n
2. Prueba con: `npm run test:whatsapp-workflow`
3. O envía mensaje real desde WhatsApp

---

## 🔧 Configuración de Nodos Específicos

### ¿Necesitas ayuda con un nodo específico?

#### Webhook
- **Guía**: `docs/GUIA_CONFIGURACION_WHATSAPP_N8N.md` - Sección "Nodo: Webhook"
- **Path**: `whatsapp-message`
- **Method**: POST

#### Extraer Mensaje (Code)
- **Guía**: `docs/GUIA_CONFIGURACION_WHATSAPP_N8N.md` - Sección "Nodo: Extraer Mensaje"
- **Código**: Ver archivo, está completo

#### Buscar Cliente (HTTP Request)
- **Guía**: `docs/GUIA_CONFIGURACION_WHATSAPP_N8N.md` - Sección "Nodo: Buscar Cliente"
- **URL**: `{{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/clients`
- **Query**: `whatsapp: eq.{{ $json.from }}`

#### RAG Consultar Contexto (HTTP Request)
- **Guía**: `docs/GUIA_CONFIGURACION_WHATSAPP_N8N.md` - Sección "Nodo: RAG"
- **URL**: `{{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/knowledge_base`
- **Query**: Ver guía completa

#### Generar Respuesta (OpenAI)
- **Guía**: `docs/GUIA_CONFIGURACION_WHATSAPP_N8N.md` - Sección "Nodo: Generar Respuesta"
- **Model**: `gpt-4o`
- **Prompts**: Ver guía completa

#### Enviar WhatsApp (HTTP Request)
- **Guía**: `docs/GUIA_CONFIGURACION_WHATSAPP_N8N.md` - Sección "Nodo: Enviar por WhatsApp"
- **URL**: `https://graph.facebook.com/v18.0/{{ $env.WHATSAPP_PHONE_NUMBER_ID }}/messages`
- **Body**: Ver guía completa

---

## 🧪 Pruebas y Debugging

### Probar Workflow
```bash
npm run test:whatsapp-workflow
```

### Ver Ejecuciones en n8n
1. Ve a **Executions**
2. Busca la ejecución más reciente
3. Revisa cada nodo:
   - ✅ Verde = Éxito
   - ⚠️ Amarillo = Advertencia
   - ❌ Rojo = Error

### Debugging en Code Nodes
```javascript
// Agregar al inicio del código
console.log('Datos recibidos:', JSON.stringify($input.all(), null, 2));
```

---

## ❓ Preguntas Frecuentes

### ¿Cómo referencio datos de otro nodo?
```
{{ $('Nombre del Nodo').item.json.campo }}
```
**Ver**: `docs/EXPRESIONES_N8N_UTILES.md`

### ¿Cómo uso variables de entorno?
```
{{ $env.NOMBRE_VARIABLE }}
```

### ¿Cómo manejo errores?
Ver sección "Manejo de Errores" en `docs/EXPRESIONES_N8N_UTILES.md`

### ¿Cómo accedo a arrays?
```
{{ $json.items[0].id }}
```

### ¿Cómo concateno strings?
```
{{ $json.from + ' - ' + $json.message }}
```

---

## 📋 Checklist de Configuración

- [ ] Workflow importado en n8n
- [ ] Variables de entorno configuradas
- [ ] Webhook configurado en Meta Dashboard
- [ ] Nodos revisados y configurados
- [ ] Workflow activado
- [ ] Prueba ejecutada exitosamente
- [ ] Mensaje real enviado y procesado

---

## 🎯 Próximos Pasos

1. **Importa el workflow** usando el JSON
2. **Configura variables** de entorno
3. **Revisa cada nodo** usando la guía
4. **Configura webhook** en Meta Dashboard
5. **Activa el workflow**
6. **Prueba** con `npm run test:whatsapp-workflow`

---

## 📚 Archivos de Referencia

- **Configuración completa**: `docs/GUIA_CONFIGURACION_WHATSAPP_N8N.md`
- **Expresiones útiles**: `docs/EXPRESIONES_N8N_UTILES.md`
- **Workflow JSON**: `docs/n8n-workflows/whatsapp-message-processor-workflow.json`
- **Prompt AI Builder**: `docs/PROMPT_WORKFLOW_WHATSAPP.md`

---

**Todo está listo para configurar el workflow** 🚀

Si necesitas ayuda con algún nodo específico, dime cuál y te doy la configuración exacta.





