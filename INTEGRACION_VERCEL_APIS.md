# 🔗 INTEGRACIÓN CON APIS DE OTROS PROYECTOS VERCEL
## Descubre y reutiliza APIs de otros proyectos en tu cuenta de Vercel

> **"No reinventes la rueda. Reutiliza lo que ya funciona en otros proyectos."**

---

## ✅ COMPONENTES IMPLEMENTADOS

### 1. Cliente de Vercel API ✅

**Archivo**: `src/lib/integrations/vercel/api-client.ts` (~200 líneas)

**Funcionalidades**:
- ✅ Lista todos los proyectos en tu cuenta de Vercel
- ✅ Obtiene deployments de cada proyecto
- ✅ Descubre endpoints disponibles automáticamente
- ✅ Llama a APIs de otros proyectos

**Métodos principales**:
- `getProjects()` - Lista todos los proyectos
- `getProjectDeployments()` - Obtiene deployments de un proyecto
- `discoverAPIs()` - Descubre APIs disponibles
- `callExternalAPI()` - Llama a una API externa

---

### 2. Integración de Proyectos ✅

**Archivo**: `src/lib/integrations/vercel/project-integration.ts` (~150 líneas)

**Funcionalidades**:
- ✅ Descubre servicios comunes (Analytics, Notifications, Storage, etc.)
- ✅ Cachea servicios disponibles
- ✅ Proporciona interfaz simple para llamar servicios

**Servicios detectados automáticamente**:
- Analytics Service (`/api/analytics`, `/api/metrics`)
- Notification Service (`/api/notifications`, `/api/alerts`)
- Storage Service (`/api/storage`, `/api/files`)
- Auth Service (`/api/auth`, `/api/user`)
- Payment Service (`/api/payments`, `/api/checkout`)
- AI Service (`/api/ai`, `/api/chat`)

---

### 3. APIs REST ✅

**Endpoints creados**:

#### GET `/api/vercel/discover`
Descubre y lista todas las APIs disponibles en otros proyectos.

**Respuesta**:
```json
{
  "success": true,
  "projects": [
    {
      "id": "proj_xxx",
      "name": "mi-otro-proyecto",
      "url": "https://mi-otro-proyecto.vercel.app",
      "alias": "mi-otro-proyecto.com"
    }
  ],
  "discoveredAPIs": [
    {
      "projectName": "mi-otro-proyecto",
      "projectUrl": "https://mi-otro-proyecto.vercel.app",
      "endpoints": [
        { "path": "/api/analytics", "method": "GET" },
        { "path": "/api/notifications", "method": "POST" }
      ]
    }
  ],
  "totalProjects": 5,
  "totalAPIs": 12
}
```

#### GET `/api/vercel/services`
Lista servicios disponibles para usar.

**Respuesta**:
```json
{
  "success": true,
  "services": [
    {
      "name": "Analytics Service",
      "projectUrl": "https://analytics.vercel.app",
      "endpoints": ["/api/analytics", "/api/metrics"],
      "description": "Servicio de análisis y métricas"
    }
  ],
  "total": 6
}
```

#### POST `/api/vercel/call`
Llama a una API de otro proyecto.

**Body**:
```json
{
  "projectUrl": "https://mi-otro-proyecto.vercel.app",
  "endpoint": "/api/analytics",
  "method": "GET",
  "body": { "userId": "123" },
  "headers": { "Authorization": "Bearer token" }
}
```

**Respuesta**:
```json
{
  "success": true,
  "data": { /* respuesta de la API */ },
  "called": "https://mi-otro-proyecto.vercel.app/api/analytics"
}
```

---

## 🔧 CONFIGURACIÓN

### Paso 1: Obtener Token de Vercel

1. Ir a: https://vercel.com/account/tokens
2. Crear nuevo token
3. Copiar el token

### Paso 2: Configurar Variable de Entorno

En Vercel Dashboard → Settings → Environment Variables:

```bash
VERCEL_API_TOKEN=tu_token_aqui
```

O en `.env.local`:
```bash
VERCEL_API_TOKEN=tu_token_aqui
```

### Paso 3: Probar Descubrimiento

```bash
# Descubrir APIs disponibles
curl https://tu-dominio.vercel.app/api/vercel/discover

# Listar servicios
curl https://tu-dominio.vercel.app/api/vercel/services
```

---

## 💻 USO EN CÓDIGO

### Ejemplo 1: Descubrir APIs

```typescript
import { getVercelAPIClient } from '@/lib/integrations/vercel/api-client'

const client = getVercelAPIClient()
const apis = await client.discoverAPIs()

console.log('APIs descubiertas:', apis)
```

### Ejemplo 2: Llamar a una API Externa

```typescript
import { getVercelAPIClient } from '@/lib/integrations/vercel/api-client'

const client = getVercelAPIClient()

// Llamar a analytics de otro proyecto
const analytics = await client.callExternalAPI(
  'https://analytics.vercel.app',
  '/api/analytics',
  {
    method: 'POST',
    body: { userId: '123', event: 'page_view' }
  }
)
```

### Ejemplo 3: Usar Servicios Integrados

```typescript
import { getProjectIntegration } from '@/lib/integrations/vercel/project-integration'

const integration = getProjectIntegration()

// Llamar a servicio de analytics
const metrics = await integration.callService(
  'Analytics Service',
  '/api/metrics',
  {
    method: 'GET',
    body: { dateRange: 'last7days' }
  }
)
```

---

## 🎯 CASOS DE USO

### 1. Reutilizar Analytics de Otro Proyecto

```typescript
// En tu código de investigación
const integration = getProjectIntegration()

const analytics = await integration.callService(
  'Analytics Service',
  '/api/analytics',
  {
    method: 'POST',
    body: {
      event: 'research_completed',
      data: researchResults
    }
  }
)
```

### 2. Enviar Notificaciones desde Otro Proyecto

```typescript
// Cuando se encuentra una oportunidad
const integration = getProjectIntegration()

await integration.callService(
  'Notification Service',
  '/api/notifications',
  {
    method: 'POST',
    body: {
      to: 'usuario@example.com',
      message: 'Nueva oportunidad encontrada',
      priority: 'high'
    }
  }
)
```

### 3. Almacenar Archivos en Otro Proyecto

```typescript
// Guardar reportes de investigación
const integration = getProjectIntegration()

await integration.callService(
  'Storage Service',
  '/api/storage/upload',
  {
    method: 'POST',
    body: {
      file: reportData,
      filename: 'research-report.json'
    }
  }
)
```

---

## 🔒 SEGURIDAD

### Autenticación

Las APIs externas pueden requerir autenticación. Pásala en los headers:

```typescript
await client.callExternalAPI(projectUrl, endpoint, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${externalApiToken}`,
    'X-API-Key': externalApiKey
  },
  body: data
})
```

### Variables de Entorno

Guarda tokens de APIs externas en variables de entorno:

```bash
# En .env.local o Vercel
EXTERNAL_ANALYTICS_TOKEN=token_aqui
EXTERNAL_NOTIFICATIONS_KEY=key_aqui
```

---

## 📊 MONITOREO

### Ver Proyectos Descubiertos

```bash
GET /api/vercel/discover
```

### Ver Servicios Disponibles

```bash
GET /api/vercel/services
```

### Logs

Las llamadas a APIs externas se registran en:
- Console logs (desarrollo)
- Vercel logs (producción)

---

## ✅ CHECKLIST

- [x] Cliente de Vercel API creado
- [x] Integración de proyectos implementada
- [x] APIs REST creadas
- [x] Documentación completa
- [ ] `VERCEL_API_TOKEN` configurado
- [ ] Probar descubrimiento de APIs
- [ ] Integrar servicios en código existente

---

## 🚀 PRÓXIMOS PASOS

1. **Configurar Token**: Agregar `VERCEL_API_TOKEN` a variables de entorno
2. **Descubrir APIs**: Ejecutar `/api/vercel/discover` para ver qué hay disponible
3. **Integrar Servicios**: Usar servicios descubiertos en el código de investigación
4. **Monitorear**: Verificar que las llamadas funcionan correctamente

---

**Generado por**: Senior AI Engineer  
**Método**: BMAD (Best-practice Modular App Development)  
**Fecha**: 2024  
**Estado**: ✅ **INTEGRACIÓN CON VERCEL APIS IMPLEMENTADA**












