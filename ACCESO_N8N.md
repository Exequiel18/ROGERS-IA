# 🔗 Acceso a Configuración de n8n

## ✅ Página Lista y Funcional

La página de configuración de n8n está disponible en:

```
http://localhost:3000/dashboard/configuracion/n8n
```

---

## 🎯 Qué Verás

### 1. Formulario de Configuración
- **URL de API de n8n**: Campo para ingresar tu URL (ej: `http://localhost:5678`)
- **API Key**: Campo opcional para autenticación
- **Botones**: 
  - 🔍 Probar Conexión
  - 💾 Guardar Configuración

### 2. Estado de Conexión
- ✅ Verde si la conexión es exitosa
- ❌ Rojo si hay error
- Muestra cantidad de workflows encontrados

### 3. Información de Conexión
- **Endpoint de Webhook**: `/api/webhooks/n8n`
- **Método**: `POST`
- **Formato esperado**: JSON con `triggerType` y `data`

### 4. Workflows Predefinidos
Lista de workflows que el sistema espera:
- `whatsapp-message-received`
- `weekly-roi-report`
- `kill-criteria-daily`
- `dfe-weekly-check`
- `payment-intent-detected`

---

## 🚀 Cómo Usar

1. **Abre la página**: `http://localhost:3000/dashboard/configuracion/n8n`

2. **Ingresa tu configuración**:
   - URL: `http://localhost:5678` (o tu URL de n8n)
   - API Key: (opcional, si está configurada)

3. **Prueba la conexión**:
   - Haz click en "🔍 Probar Conexión"
   - Espera el resultado

4. **Guarda la configuración**:
   - Si la conexión es exitosa, haz click en "💾 Guardar Configuración"
   - La configuración se guardará en `.env.local`

---

## 🔧 Configuración Manual (Alternativa)

Si prefieres configurar manualmente, edita `.env.local`:

```bash
N8N_API_URL=http://localhost:5678
N8N_API_KEY=tu_api_key_opcional
```

---

## 📡 Webhook para n8n

Una vez configurado, tu n8n puede enviar triggers a:

```
POST http://localhost:3000/api/webhooks/n8n
```

**Formato**:
```json
{
  "triggerType": "whatsapp | cron | payment | compliance",
  "data": {
    "workflowId": "nombre-del-workflow",
    // ... otros datos específicos
  }
}
```

---

## ✅ Estado Actual

- ✅ Página creada: `/dashboard/configuracion/n8n`
- ✅ Componente funcional: `N8NConfig.tsx`
- ✅ API endpoints: `/api/n8n/test` y `/api/n8n/config`
- ✅ Cliente n8n mejorado con métodos de conexión
- ✅ Documentación completa

---

**Todo listo para conectar tu n8n** 🎉














