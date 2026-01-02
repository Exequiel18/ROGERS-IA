# 🚀 GUÍA COMPLETA: DEPLOY A VERCEL PARA HABILITAR WEBHOOKS

**Objetivo**: Habilitar URLs públicas para webhooks de Mercado Pago y WhatsApp  
**Tiempo Estimado**: 1-2 horas  
**Prioridad**: 🔴 **CRÍTICO** - Sin esto, los webhooks NO funcionan

---

## 📋 PREREQUISITOS

- [x] Código en repositorio Git (GitHub, GitLab, o Bitbucket)
- [x] Cuenta de Vercel (gratis): https://vercel.com/signup
- [x] Variables de entorno preparadas (ver `env.example`)

---

## 🎯 PASO 1: VERIFICAR BUILD LOCAL (5 minutos)

Antes de deployar, verificar que el proyecto compila sin errores:

```bash
# Instalar dependencias si no están instaladas
npm install

# Verificar que no hay errores de TypeScript
npm run type-check

# Hacer build de producción
npm run build
```

**Si hay errores**: Corregirlos antes de continuar.  
**Si el build es exitoso**: Continuar al siguiente paso.

---

## 🎯 PASO 2: CONECTAR REPOSITORIO A VERCEL (10 minutos)

### 2.1. Crear Proyecto en Vercel

1. **Ir a Vercel Dashboard**: https://vercel.com/dashboard
2. **Click en "Add New..." → "Project"**
3. **Importar Repositorio**:
   - Seleccionar tu repositorio (GitHub/GitLab/Bitbucket)
   - Si no aparece, conectar cuenta de Git primero

### 2.2. Configurar Proyecto

1. **Framework Preset**: Next.js (debe detectarse automáticamente)
2. **Root Directory**: `./` (raíz del proyecto)
3. **Build Command**: `npm run build` (default)
4. **Output Directory**: `.next` (default)
5. **Install Command**: `npm install` (default)

**NO hacer click en "Deploy" todavía** - Primero configurar variables de entorno.

---

## 🎯 PASO 3: CONFIGURAR VARIABLES DE ENTORNO (15 minutos)

### 3.1. Variables Críticas para Webhooks

En Vercel Dashboard → Tu Proyecto → Settings → Environment Variables, agregar:

#### **OBLIGATORIAS (Sin estas, webhooks NO funcionan)**:

```env
# URL Pública de la Aplicación (CRÍTICO)
NEXT_PUBLIC_APP_URL=https://tu-proyecto.vercel.app
# ⚠️ IMPORTANTE: Reemplazar "tu-proyecto" con el nombre real después del primer deploy

# Supabase (Mínimo para que funcione)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Node Environment
NODE_ENV=production
```

#### **OPCIONALES (Para funcionalidad completa)**:

```env
# Mercado Pago (Configurar después de obtener tokens)
MERCADOPAGO_ACCESS_TOKEN=APP_USR-XXXXX
MERCADOPAGO_PUBLIC_KEY=APP_USR-XXXXX
MERCADOPAGO_WEBHOOK_SECRET=tu_webhook_secret

# WhatsApp (Configurar después de aprobación de Meta)
WHATSAPP_ACCESS_TOKEN=EAABwzLixnjYBO...
WHATSAPP_PHONE_NUMBER_ID=123456789012345
WHATSAPP_BUSINESS_ACCOUNT_ID=123456789012345
WHATSAPP_VERIFY_TOKEN=tu_verify_token_secreto

# n8n (Opcional)
N8N_API_URL=https://tu-n8n-instance.com
N8N_API_KEY=tu_api_key

# AFIP (Opcional para empezar)
AFIP_CUIT=20-12345678-9
AFIP_ENVIRONMENT=testing

# Security
NEXTAUTH_SECRET=generar_con_openssl_rand_base64_32
NEXTAUTH_URL=https://tu-proyecto.vercel.app
```

### 3.2. Configurar para Todos los Entornos

Para cada variable, seleccionar:
- ✅ **Production**
- ✅ **Preview** (opcional, pero recomendado)
- ✅ **Development** (opcional)

### 3.3. Generar Secrets Necesarios

```bash
# Generar NEXTAUTH_SECRET
openssl rand -base64 32

# Generar CRON_SECRET
openssl rand -base64 32

# Generar WHATSAPP_VERIFY_TOKEN
openssl rand -base64 32
```

---

## 🎯 PASO 4: DEPLOY INICIAL (5 minutos)

1. **Click en "Deploy"** en Vercel Dashboard
2. **Esperar a que termine el build** (2-5 minutos)
3. **Obtener URL de producción**: `https://tu-proyecto.vercel.app`

### 4.1. Actualizar NEXT_PUBLIC_APP_URL

**CRÍTICO**: Después del primer deploy, actualizar la variable `NEXT_PUBLIC_APP_URL`:

1. Ir a: Settings → Environment Variables
2. Editar `NEXT_PUBLIC_APP_URL`
3. Cambiar a: `https://tu-proyecto.vercel.app` (URL real)
4. **Redeploy** para aplicar cambios

---

## 🎯 PASO 5: VERIFICAR DEPLOY (10 minutos)

### 5.1. Verificar que la App Funciona

```bash
# Probar URL principal
curl https://tu-proyecto.vercel.app

# Debe retornar HTML de la página principal
```

### 5.2. Verificar Endpoints de Webhooks

```bash
# Webhook de WhatsApp (debe retornar 200 con challenge)
curl "https://tu-proyecto.vercel.app/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=TU_TOKEN&hub.challenge=test"

# Webhook de Mercado Pago (debe retornar 200)
curl -X POST https://tu-proyecto.vercel.app/api/webhooks/mercadopago \
  -H "Content-Type: application/json" \
  -d '{"type":"test"}'

# Webhook de n8n (debe retornar 200)
curl -X POST https://tu-proyecto.vercel.app/api/webhooks/n8n \
  -H "Content-Type: application/json" \
  -d '{"test":true}'
```

**Si todos retornan 200**: ✅ Webhooks están públicos y funcionando  
**Si hay errores**: Verificar logs en Vercel Dashboard → Deployments → Logs

---

## 🎯 PASO 6: CONFIGURAR WEBHOOKS EXTERNOS (30 minutos)

### 6.1. Configurar Webhook de Mercado Pago

1. **Ir a Mercado Pago Dashboard**: https://www.mercadopago.com.ar/developers/panel/app
2. **Seleccionar tu aplicación**
3. **Ir a "Webhooks"**
4. **Agregar Webhook**:
   - **URL**: `https://tu-proyecto.vercel.app/api/webhooks/mercadopago`
   - **Eventos**: Seleccionar `payment` y `merchant_order`
   - **Guardar**
5. **Copiar "Webhook Secret"** y agregarlo a Vercel como `MERCADOPAGO_WEBHOOK_SECRET`
6. **Redeploy** para aplicar el secret

### 6.2. Configurar Webhook de WhatsApp (Meta)

1. **Ir a Meta Business Dashboard**: https://business.facebook.com/
2. **Seleccionar tu cuenta de negocio**
3. **Ir a WhatsApp → Configuration → Webhooks**
4. **Click en "Edit" o "Add Webhook"**
5. **Configurar**:
   - **Callback URL**: `https://tu-proyecto.vercel.app/api/webhooks/whatsapp`
   - **Verify Token**: El mismo que configuraste en `WHATSAPP_VERIFY_TOKEN`
   - **Suscribirse a eventos**: `messages`, `message_status`
6. **Click en "Verify and Save"**
7. **Meta enviará un GET request** para verificar - debe retornar el `hub.challenge`

**Si la verificación falla**: Verificar que `WHATSAPP_VERIFY_TOKEN` esté correctamente configurado en Vercel.

---

## 🎯 PASO 7: CONFIGURAR DOMINIO PERSONALIZADO (Opcional, 15 minutos)

### 7.1. Agregar Dominio en Vercel

1. **Ir a**: Settings → Domains
2. **Agregar dominio**: `rogersia.com.ar` (o el que tengas)
3. **Configurar DNS** según instrucciones de Vercel:
   - Agregar registro CNAME o A
   - Esperar propagación (5-30 minutos)

### 7.2. Actualizar NEXT_PUBLIC_APP_URL

1. **Actualizar variable** `NEXT_PUBLIC_APP_URL` a: `https://rogersia.com.ar`
2. **Redeploy** para aplicar cambios
3. **Actualizar webhooks** en Mercado Pago y Meta con nueva URL

---

## ✅ CHECKLIST POST-DEPLOY

- [ ] Build exitoso en Vercel
- [ ] URL pública accesible: `https://tu-proyecto.vercel.app`
- [ ] Variable `NEXT_PUBLIC_APP_URL` configurada correctamente
- [ ] Webhook de WhatsApp responde a GET (verificación)
- [ ] Webhook de Mercado Pago responde a POST
- [ ] Webhook de n8n responde a POST
- [ ] Webhook de Mercado Pago configurado en Dashboard
- [ ] Webhook de WhatsApp configurado en Meta Dashboard
- [ ] Logs en Vercel no muestran errores críticos

---

## 🔍 VERIFICACIÓN DE WEBHOOKS

### Script de Verificación Automática

Ejecutar después del deploy:

```bash
# Usar el script de verificación
npm run verify:webhooks
```

O manualmente:

```bash
# Verificar webhook de WhatsApp
curl "https://tu-proyecto.vercel.app/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=TU_TOKEN&hub.challenge=test"

# Verificar webhook de Mercado Pago
curl -X POST https://tu-proyecto.vercel.app/api/webhooks/mercadopago \
  -H "Content-Type: application/json" \
  -H "x-signature: test" \
  -d '{"type":"payment","data":{"id":"123456"}}'
```

---

## 🚨 SOLUCIÓN DE PROBLEMAS

### Error: "Build Failed"

**Causa común**: Errores de TypeScript o dependencias faltantes

**Solución**:
1. Verificar logs en Vercel Dashboard
2. Corregir errores localmente
3. Hacer commit y push
4. Vercel redeployará automáticamente

### Error: "Webhook no responde"

**Causa común**: Variable `NEXT_PUBLIC_APP_URL` incorrecta

**Solución**:
1. Verificar que `NEXT_PUBLIC_APP_URL` sea la URL real de Vercel
2. Redeploy después de actualizar
3. Probar webhook nuevamente

### Error: "Invalid Signature" (Mercado Pago)

**Causa común**: `MERCADOPAGO_WEBHOOK_SECRET` no configurado o incorrecto

**Solución**:
1. Obtener secret correcto de Mercado Pago Dashboard
2. Actualizar en Vercel
3. Redeploy

### Error: "Verify Token Failed" (WhatsApp)

**Causa común**: `WHATSAPP_VERIFY_TOKEN` no coincide

**Solución**:
1. Verificar que el token en Vercel sea el mismo que en Meta Dashboard
2. Redeploy
3. Reintentar verificación en Meta

---

## 📊 MÉTRICAS POST-DEPLOY

### Verificar en Vercel Dashboard:

1. **Deployments**: Verificar que el último deploy sea exitoso
2. **Analytics**: Verificar tráfico (debe ser 0 inicialmente)
3. **Logs**: Revisar logs para errores

### Verificar Webhooks:

1. **Mercado Pago**: Dashboard → Webhooks → Ver eventos recibidos
2. **WhatsApp**: Meta Dashboard → WhatsApp → Webhooks → Ver eventos

---

## 🎯 PRÓXIMOS PASOS

Después de completar este deploy:

1. ✅ **Webhooks públicos habilitados** → Continuar con configuración de Mercado Pago
2. ✅ **URL pública disponible** → Configurar WhatsApp Business API
3. ✅ **Infraestructura lista** → Implementar sistema de suscripciones

---

## 💡 TIPS IMPORTANTES

1. **NUNCA commitear** `.env.local` o variables sensibles
2. **Siempre usar** variables de entorno en Vercel
3. **Verificar** que `NEXT_PUBLIC_APP_URL` sea HTTPS (no HTTP)
4. **Redeploy** después de cambiar variables de entorno
5. **Monitorear logs** en Vercel para detectar errores temprano

---

**Cursor, con este deploy, los webhooks estarán públicos y listos para recibir notificaciones de Mercado Pago y WhatsApp. Es el primer paso crítico para activar el sistema de ingresos. 🚀**






