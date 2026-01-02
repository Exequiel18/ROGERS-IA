# 🚀 CREAR PROYECTO EN VERCEL - ROGERS IA
## Hacer Real el Proyecto en Producción

> **"De código local a proyecto real en Vercel"**

---

## ✅ COMPONENTES CREADOS

### 1. Creador de Proyecto en Vercel ✅

**Archivo**: `src/lib/integrations/vercel/project-creator.ts`

**Funcionalidades**:
- ✅ Crea proyecto en Vercel automáticamente
- ✅ Verifica si el proyecto ya existe
- ✅ Configura variables de entorno
- ✅ Configura build settings

### 2. API para Crear Proyecto ✅

**Archivo**: `src/app/api/vercel/create-project/route.ts`

**Endpoints**:
- `POST /api/vercel/create-project` - Crea el proyecto
- `GET /api/vercel/create-project` - Verifica si existe

### 3. Script de Despliegue ✅

**Archivo**: `scripts/deploy-to-vercel.ts`

**Funcionalidades**:
- ✅ Crea proyecto en Vercel
- ✅ Verifica proyectos disponibles
- ✅ Descubre APIs de otros proyectos
- ✅ Configura todo automáticamente

---

## 🚀 CÓMO CREAR EL PROYECTO

### Opción 1: Script Automático (Recomendado)

```bash
npm run deploy:vercel
```

Este script:
1. ✅ Verifica tokens configurados
2. ✅ Crea proyecto en Vercel (o usa existente)
3. ✅ Configura variables de entorno
4. ✅ Descubre APIs disponibles
5. ✅ Muestra próximos pasos

### Opción 2: API Endpoint

```bash
# Crear proyecto
curl -X POST http://localhost:3000/api/vercel/create-project

# Verificar si existe
curl http://localhost:3000/api/vercel/create-project
```

### Opción 3: Código Directo

```typescript
import { getVercelProjectCreator } from '@/lib/integrations/vercel/project-creator'

const creator = getVercelProjectCreator()
const result = await creator.setupRogersIA()
console.log(result)
```

---

## 🔧 CONFIGURACIÓN REQUERIDA

### Variables de Entorno

Antes de ejecutar, asegúrate de tener:

```bash
VERCEL_API_TOKEN=vck_1QWrvXP3UnqAyYkx3oCXciYPJr6m4TzwOXvESfmKX1OX5GzNC5327uV0
VERCEL_TEAM_ID=summs2yEgAcyyUtvDFfhTLx7
EXTERNAL_API_TOKEN=9WPMt4hLSMPj6mYHGiduWt9q
```

**Configurar automáticamente**:
```powershell
.\scripts\setup-vercel-token.ps1
```

---

## 📋 PROCESO COMPLETO

### Paso 1: Configurar Tokens

```powershell
.\scripts\setup-vercel-token.ps1
```

### Paso 2: Crear Proyecto en Vercel

```bash
npm run deploy:vercel
```

### Paso 3: Conectar Repositorio (Opcional)

1. Ir a Vercel Dashboard → Tu Proyecto → Settings → Git
2. Conectar repositorio GitHub/GitLab/Bitbucket
3. Configurar auto-deploy

### Paso 4: Configurar Variables de Entorno Adicionales

En Vercel Dashboard → Settings → Environment Variables, agregar:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# OpenAI
OPENAI_API_KEY=

# Mercado Pago
MERCADOPAGO_ACCESS_TOKEN=
MERCADOPAGO_PUBLIC_KEY=

# WhatsApp
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=

# n8n
N8N_API_URL=
N8N_API_KEY=

# Cron Jobs
CRON_SECRET=
```

### Paso 5: Primer Deployment

```bash
# Si tienes Vercel CLI
vercel --prod

# O hacer push al repositorio conectado
git push origin main
```

### Paso 6: Verificar Cron Jobs

1. Ir a Vercel Dashboard → Tu Proyecto → Settings → Cron Jobs
2. Verificar que aparecen:
   - `/api/cron/research` (cada hora)
   - `/api/cron/continuous` (cada 15 minutos)

---

## 🧪 PROBAR DESPUÉS DEL DESPLIEGUE

### 1. Probar Conexión

```bash
curl https://rogers-ia.vercel.app/api/vercel/test
```

### 2. Descubrir APIs

```bash
curl https://rogers-ia.vercel.app/api/vercel/discover
```

### 3. Probar Cron Jobs

```bash
# Investigaciones
curl -X POST https://rogers-ia.vercel.app/api/cron/research \
  -H "Authorization: Bearer $CRON_SECRET"

# Ejecución continua
curl -X POST https://rogers-ia.vercel.app/api/cron/continuous \
  -H "Authorization: Bearer $CRON_SECRET"
```

---

## ✅ CHECKLIST

- [x] Creador de proyecto implementado
- [x] API para crear proyecto creada
- [x] Script de despliegue creado
- [ ] Tokens configurados
- [ ] Proyecto creado en Vercel
- [ ] Variables de entorno configuradas
- [ ] Primer deployment realizado
- [ ] Cron jobs verificados
- [ ] Endpoints probados

---

## 🎉 RESULTADO

**Rogers IA será un proyecto real en Vercel** ✅

El proyecto:
- ✅ Existe en tu cuenta de Vercel
- ✅ Tiene URL de producción
- ✅ Cron jobs configurados
- ✅ Variables de entorno configuradas
- ✅ Listo para recibir deployments

**Ejecuta `npm run deploy:vercel` para hacerlo realidad.** 🚀

---

**Generado por**: Senior AI Engineer  
**Método**: BMAD (Best-practice Modular App Development)  
**Fecha**: 2024  
**Estado**: ✅ **LISTO PARA CREAR PROYECTO EN VERCEL**












