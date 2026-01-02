# 💰 CHECKLIST DETALLADO: QUÉ FALTA PARA GENERAR INGRESOS

**Fecha**: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")  
**Prioridad**: 🔴 **CRÍTICO** - Sin estos componentes, el sistema NO puede generar ingresos reales

---

## 📊 RESUMEN EJECUTIVO

**Estado Actual**: Sistema funcional a nivel de código, pero **NO operativo para generar ingresos**  
**Bloqueadores Críticos**: 8 componentes faltantes  
**Tiempo Estimado de Activación**: 2-4 semanas (dependiendo de aprobaciones externas)

---

## 🔴 BLOQUEADORES CRÍTICOS (Sin estos, NO hay ingresos)

### 1. ❌ CONFIGURACIÓN MERCADO PAGO (PRODUCCIÓN)

**Estado**: Código implementado ✅ | Configuración faltante ❌  
**Impacto**: **BLOQUEADOR TOTAL** - Sin esto, no se pueden generar links de pago ni recibir pagos

#### Variables de Entorno Faltantes:
```env
MERCADOPAGO_ACCESS_TOKEN=APP_USR-XXXXX-XXXXX  # Token de producción (NO sandbox)
MERCADOPAGO_PUBLIC_KEY=APP_USR-XXXXX-XXXXX    # Public key de producción
MERCADOPAGO_WEBHOOK_SECRET=tu_webhook_secret  # Secret para validar webhooks
```

#### Pasos Requeridos:

1. **Crear Cuenta Mercado Pago**:
   - Ir a: https://www.mercadopago.com.ar/developers
   - Crear aplicación
   - Obtener `ACCESS_TOKEN` de producción (NO sandbox)
   - Obtener `PUBLIC_KEY`

2. **Configurar Webhook en Mercado Pago Dashboard**:
   - URL: `https://tu-dominio.vercel.app/api/webhooks/mercadopago`
   - Eventos: `payment`, `merchant_order`
   - Generar `WEBHOOK_SECRET`

3. **Verificar Integración**:
   ```bash
   # Probar creación de link de pago
   curl -X POST https://api.mercadopago.com/checkout/preferences \
     -H "Authorization: Bearer $MERCADOPAGO_ACCESS_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"items":[{"title":"Test","quantity":1,"unit_price":100}],"currency_id":"ARS"}'
   ```

**Archivos Afectados**:
- `src/lib/mercadopago/checkout-client.ts` (línea 142: requiere `MERCADOPAGO_ACCESS_TOKEN`)
- `src/app/api/webhooks/mercadopago/route.ts` (línea 20: requiere `MERCADOPAGO_WEBHOOK_SECRET`)

**Costo**: Gratis (Mercado Pago no cobra por crear cuenta)  
**Tiempo**: 1-2 días (aprobación de cuenta puede tardar)

---

### 2. ❌ WHATSAPP BUSINESS API (PRODUCCIÓN)

**Estado**: Código implementado ✅ | Configuración faltante ❌  
**Impacto**: **BLOQUEADOR TOTAL** - Sin esto, no se pueden enviar mensajes automáticos ni recibir mensajes de clientes

#### Variables de Entorno Faltantes:
```env
WHATSAPP_ACCESS_TOKEN=EAABwzLixnjYBO...  # Token permanente de Meta
WHATSAPP_PHONE_NUMBER_ID=123456789012345  # ID del número de teléfono verificado
WHATSAPP_BUSINESS_ACCOUNT_ID=123456789012345  # ID de la cuenta de negocio
WHATSAPP_VERIFY_TOKEN=tu_verify_token_secreto  # Token para verificar webhook
```

#### Pasos Requeridos:

1. **Crear Meta Business Account**:
   - Ir a: https://business.facebook.com/
   - Crear cuenta de negocio
   - Verificar identidad (puede tardar 1-3 días)

2. **Configurar WhatsApp Business API**:
   - Opción A: Meta directamente (gratis, pero requiere aprobación)
   - Opción B: Tech Provider (Twilio, MessageBird, etc.) - más rápido pero pago
   - Obtener número de teléfono verificado
   - Obtener `ACCESS_TOKEN` permanente

3. **Configurar Webhook**:
   - URL: `https://tu-dominio.vercel.app/api/webhooks/whatsapp`
   - Verificar con `WHATSAPP_VERIFY_TOKEN`
   - Suscribirse a eventos: `messages`, `message_status`

4. **Crear Plantillas de Mensajes** (requerido por Meta):
   - Plantilla: "Confirmación de Pago"
   - Plantilla: "Link de Pago"
   - Plantilla: "Bienvenida"
   - Aprobar en Meta (puede tardar 24-48 horas)

**Archivos Afectados**:
- `src/lib/whatsapp/business-client.ts` (línea 87: requiere tokens)
- `src/app/api/webhooks/whatsapp/route.ts` (requiere verificación)

**Costo**: 
- Meta directamente: Gratis (pero requiere aprobación)
- Tech Provider: $0.005 - $0.01 por mensaje

**Tiempo**: 3-7 días (aprobación de Meta puede tardar)

---

### 3. ❌ DEPLOY A PRODUCCIÓN (VERCEL)

**Estado**: Código listo ✅ | Deploy faltante ❌  
**Impacto**: **BLOQUEADOR TOTAL** - Sin URL pública, los webhooks no funcionan

#### Pasos Requeridos:

1. **Conectar Repositorio a Vercel**:
   - Ir a: https://vercel.com/
   - Conectar repositorio GitHub/GitLab
   - Configurar proyecto

2. **Configurar Variables de Entorno en Vercel**:
   - Copiar todas las variables de `.env.local` a Vercel Dashboard
   - **CRÍTICO**: Configurar `NEXT_PUBLIC_APP_URL` con URL de producción
   - Ejemplo: `NEXT_PUBLIC_APP_URL=https://rogers-ia.vercel.app`

3. **Configurar Dominio Personalizado** (Opcional pero recomendado):
   - Comprar dominio (ej: `rogersia.com.ar`)
   - Configurar DNS en Vercel
   - Actualizar `NEXT_PUBLIC_APP_URL`

4. **Verificar Build**:
   ```bash
   npm run build
   # Si hay errores, corregir antes de deploy
   ```

5. **Deploy Inicial**:
   - Vercel detecta cambios automáticamente
   - O hacer deploy manual desde dashboard

**Archivos Afectados**:
- `vercel.json` (ya existe, solo necesita configuración)
- Todas las URLs hardcodeadas deben usar `NEXT_PUBLIC_APP_URL`

**Costo**: 
- Vercel Hobby: Gratis (hasta 100GB bandwidth)
- Vercel Pro: $20/mes (si necesitas más recursos)

**Tiempo**: 1-2 horas (si no hay errores de build)

---

### 4. ❌ CONFIGURACIÓN WEBHOOKS PÚBLICOS

**Estado**: Endpoints implementados ✅ | URLs públicas faltantes ❌  
**Impacto**: **BLOQUEADOR TOTAL** - Sin webhooks públicos, no se reciben notificaciones de pagos ni mensajes

#### Webhooks que DEBEN estar públicos:

1. **Mercado Pago Webhook**:
   - URL: `https://tu-dominio.vercel.app/api/webhooks/mercadopago`
   - Configurar en: Mercado Pago Dashboard → Webhooks
   - Validar firma con `MERCADOPAGO_WEBHOOK_SECRET`

2. **WhatsApp Webhook**:
   - URL: `https://tu-dominio.vercel.app/api/webhooks/whatsapp`
   - Configurar en: Meta Business Dashboard → WhatsApp → Configuration
   - Verificar con `WHATSAPP_VERIFY_TOKEN`

3. **n8n Webhook** (Opcional, pero recomendado):
   - URL: `https://tu-dominio.vercel.app/api/webhooks/n8n`
   - Configurar en: n8n workflows

#### Verificación de Webhooks:

```bash
# Probar webhook de Mercado Pago
curl -X POST https://tu-dominio.vercel.app/api/webhooks/mercadopago \
  -H "Content-Type: application/json" \
  -H "x-signature: test" \
  -d '{"type":"payment","data":{"id":"123456"}}'

# Probar webhook de WhatsApp
curl -X GET "https://tu-dominio.vercel.app/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=TU_TOKEN&hub.challenge=CHALLENGE"
```

**Tiempo**: 30 minutos (después de deploy)

---

### 5. ❌ SISTEMA DE SUSCRIPCIONES (RECURRING PAYMENTS)

**Estado**: **NO IMPLEMENTADO** ❌  
**Impacto**: **BLOQUEADOR PARCIAL** - Solo se pueden hacer pagos únicos, no suscripciones recurrentes

#### Lo que FALTA:

1. **Modelo de Suscripciones en Base de Datos**:
   ```sql
   -- Tabla de suscripciones (NO EXISTE)
   CREATE TABLE subscriptions (
     id UUID PRIMARY KEY,
     user_id UUID REFERENCES users(id),
     plan_id TEXT, -- 'basic', 'pro', 'enterprise'
     status TEXT, -- 'active', 'cancelled', 'expired'
     mercado_pago_subscription_id TEXT,
     current_period_start TIMESTAMPTZ,
     current_period_end TIMESTAMPTZ,
     created_at TIMESTAMPTZ DEFAULT NOW()
   );
   ```

2. **Integración con Mercado Pago Subscriptions API**:
   - Crear suscripciones recurrentes
   - Manejar renovaciones automáticas
   - Procesar cancelaciones

3. **API Routes Faltantes**:
   - `POST /api/subscriptions/create` - Crear suscripción
   - `POST /api/subscriptions/cancel` - Cancelar suscripción
   - `GET /api/subscriptions/status` - Estado de suscripción

4. **Webhook de Suscripciones**:
   - Actualizar `src/app/api/webhooks/mercadopago/route.ts`
   - Manejar eventos: `subscription_created`, `subscription_updated`, `subscription_cancelled`

**Archivos a Crear**:
- `src/lib/services/subscriptions.ts` (nuevo)
- `src/app/api/subscriptions/create/route.ts` (nuevo)
- `src/app/api/subscriptions/cancel/route.ts` (nuevo)
- `supabase/migrations/008_subscriptions.sql` (nuevo)

**Costo**: Gratis (Mercado Pago no cobra extra por suscripciones)  
**Tiempo**: 2-3 días de desarrollo

---

### 6. ❌ CONFIGURACIÓN SUPABASE (PRODUCCIÓN)

**Estado**: Migraciones listas ✅ | Variables de entorno faltantes ❌  
**Impacto**: **BLOQUEADOR TOTAL** - Sin base de datos, no se guardan datos

#### Variables de Entorno Faltantes:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
DATABASE_URL=postgresql://postgres:[PASSWORD]@db.xxxxx.supabase.co:5432/postgres
```

#### Pasos Requeridos:

1. **Crear Proyecto Supabase**:
   - Ir a: https://supabase.com/
   - Crear proyecto nuevo
   - Esperar aprovisionamiento (2-5 minutos)

2. **Ejecutar Migraciones**:
   - Ir a: Supabase Dashboard → SQL Editor
   - Ejecutar migraciones en orden:
     1. `001_initial_schema.sql`
     2. `002_frontier_firm_schema.sql` (si existe)
     3. `005_expansion_autonoma.sql` (si existe)
     4. `007_badge_maestro_fiscal.sql`

3. **Configurar RLS (Row Level Security)**:
   - Verificar que las políticas RLS estén activas
   - Probar acceso desde aplicación

4. **Obtener Credenciales**:
   - `NEXT_PUBLIC_SUPABASE_URL`: Dashboard → Settings → API
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Dashboard → Settings → API
   - `SUPABASE_SERVICE_ROLE_KEY`: Dashboard → Settings → API (⚠️ SECRETO)

**Costo**: 
- Supabase Free: Gratis (hasta 500MB database, 2GB bandwidth)
- Supabase Pro: $25/mes (si necesitas más recursos)

**Tiempo**: 30 minutos (después de crear proyecto)

---

### 7. ❌ CERTIFICADOS AFIP (PARA FACTURACIÓN ELECTRÓNICA)

**Estado**: Código implementado ✅ | Certificados faltantes ❌  
**Impacto**: **BLOQUEADOR PARCIAL** - No se puede facturar electrónicamente, pero el sistema funciona sin esto

#### Variables de Entorno Faltantes:
```env
AFIP_CUIT=20-12345678-9
AFIP_CERT_PATH=./certs/afip_cert.pem
AFIP_KEY_PATH=./certs/afip_key.pem
AFIP_ENVIRONMENT=production  # o 'testing' para pruebas
```

#### Pasos Requeridos:

1. **Obtener Certificados AFIP**:
   - Ir a: https://www.afip.gob.ar/fe/
   - Generar certificados digitales
   - Descargar `.pem` (certificado) y `.key` (clave privada)

2. **Subir Certificados a Vercel**:
   - Opción A: Subir como variables de entorno (base64)
   - Opción B: Usar Vercel Blob Storage
   - ⚠️ **NUNCA** commitear certificados en Git

3. **Configurar en Producción**:
   - Actualizar `AFIP_CERT_PATH` y `AFIP_KEY_PATH` en Vercel
   - Configurar `AFIP_ENVIRONMENT=production`

**Costo**: Gratis (AFIP no cobra por certificados)  
**Tiempo**: 1-2 días (proceso burocrático de AFIP)

**Nota**: Este componente es **OPCIONAL** para empezar a generar ingresos. El sistema puede funcionar sin facturación electrónica inicialmente.

---

### 8. ❌ CONFIGURACIÓN n8n (ORQUESTACIÓN)

**Estado**: Código implementado ✅ | Instancia faltante ❌  
**Impacto**: **BLOQUEADOR PARCIAL** - Automatizaciones no funcionan, pero sistema básico sí

#### Variables de Entorno Faltantes:
```env
N8N_API_URL=https://tu-n8n-instance.com  # o http://localhost:5678 para local
N8N_API_KEY=tu_api_key_secreta
```

#### Opciones de Instalación:

1. **n8n Cloud** (Recomendado para producción):
   - Ir a: https://n8n.io/cloud
   - Crear cuenta
   - Obtener `API_URL` y `API_KEY`
   - Costo: $20/mes (plan básico)

2. **n8n Self-Hosted** (Vercel/Heroku):
   - Deploy en Vercel usando n8n Docker image
   - Configurar variables de entorno
   - Costo: Gratis (pero requiere servidor)

3. **n8n Local** (Solo desarrollo):
   - `npm install -g n8n`
   - `n8n start`
   - Solo para pruebas locales

#### Workflows Requeridos:

1. **Campaña de Nurturing**:
   - Enviar mensajes automáticos a leads
   - Seguimiento cada 24-48 horas

2. **Validación de Kill Criteria**:
   - Verificar cada 24 horas si lead debe ser descartado
   - Marcar como "muerto" si no responde

3. **Webhooks Bidireccionales**:
   - Recibir notificaciones de ROGERS IA
   - Enviar comandos a ROGERS IA

**Costo**: $20/mes (n8n Cloud) o Gratis (self-hosted)  
**Tiempo**: 2-3 horas (configurar workflows)

**Nota**: Este componente es **OPCIONAL** para empezar. El sistema puede funcionar sin n8n inicialmente.

---

## 🟡 COMPONENTES IMPORTANTES (No bloquean, pero mejoran experiencia)

### 9. ⚠️ PÁGINAS DE ÉXITO/ERROR DE PAGO

**Estado**: URLs referenciadas ✅ | Páginas faltantes ❌  
**Impacto**: Usuarios no ven confirmación después de pagar

#### Páginas a Crear:

1. **`src/app/pago/exito/page.tsx`**:
   - Mensaje de éxito
   - Botón para volver al dashboard
   - Mostrar detalles del pago

2. **`src/app/pago/error/page.tsx`**:
   - Mensaje de error
   - Botón para reintentar
   - Contacto de soporte

3. **`src/app/pago/pendiente/page.tsx`**:
   - Mensaje de pago pendiente
   - Instrucciones de qué hacer

**Referencias en Código**:
- `src/lib/mercadopago/checkout-client.ts` (líneas 46-48)

**Tiempo**: 2-3 horas

---

### 10. ⚠️ SISTEMA DE NOTIFICACIONES POR EMAIL

**Estado**: **NO IMPLEMENTADO** ❌  
**Impacto**: Usuarios no reciben confirmaciones por email

#### Lo que FALTA:

1. **Servicio de Email** (Resend, SendGrid, etc.):
   ```env
   RESEND_API_KEY=re_xxxxx
   ```

2. **Templates de Email**:
   - Confirmación de pago
   - Bienvenida
   - Recordatorio de suscripción

3. **API Routes**:
   - `POST /api/email/send` - Enviar email

**Tiempo**: 1 día

---

### 11. ⚠️ MONITOREO Y LOGGING

**Estado**: Endpoints existen ✅ | Configuración faltante ❌  
**Impacto**: No se pueden diagnosticar problemas en producción

#### Lo que FALTA:

1. **Sentry o Similar** (Error Tracking):
   ```env
   SENTRY_DSN=https://xxxxx@sentry.io/xxxxx
   ```

2. **Vercel Analytics** (Opcional):
   - Activar en Vercel Dashboard
   - Ver métricas de uso

3. **Logging Centralizado**:
   - Usar Vercel Logs o servicio externo
   - Configurar niveles de log

**Tiempo**: 2-3 horas

---

## 📋 CHECKLIST DE ACTIVACIÓN (ORDEN DE PRIORIDAD)

### FASE 1: BLOQUEADORES CRÍTICOS (Semana 1)

- [ ] **1. Configurar Supabase** (30 min)
  - Crear proyecto
  - Ejecutar migraciones
  - Obtener credenciales

- [ ] **2. Deploy a Vercel** (1-2 horas)
  - Conectar repositorio
  - Configurar variables de entorno
  - Hacer deploy inicial

- [ ] **3. Configurar Mercado Pago** (1-2 días)
  - Crear cuenta
  - Obtener tokens de producción
  - Configurar webhook

- [ ] **4. Configurar WhatsApp Business API** (3-7 días)
  - Crear Meta Business Account
  - Obtener número verificado
  - Configurar webhook
  - Crear plantillas de mensajes

### FASE 2: COMPONENTES ESENCIALES (Semana 2)

- [ ] **5. Verificar Webhooks Públicos** (30 min)
  - Probar webhook Mercado Pago
  - Probar webhook WhatsApp
  - Verificar firmas

- [ ] **6. Crear Páginas de Pago** (2-3 horas)
  - `/pago/exito`
  - `/pago/error`
  - `/pago/pendiente`

### FASE 3: MEJORAS (Semana 3-4)

- [ ] **7. Implementar Sistema de Suscripciones** (2-3 días)
  - Crear tabla de suscripciones
  - Integrar Mercado Pago Subscriptions
  - Crear API routes

- [ ] **8. Configurar n8n** (2-3 horas)
  - Crear instancia
  - Configurar workflows
  - Conectar con ROGERS IA

- [ ] **9. Configurar AFIP** (1-2 días)
  - Obtener certificados
  - Configurar en producción

- [ ] **10. Sistema de Email** (1 día)
  - Configurar Resend/SendGrid
  - Crear templates

---

## 💰 COSTOS MENSUALES ESTIMADOS

| Servicio | Plan | Costo Mensual |
|----------|------|---------------|
| Vercel | Hobby | $0 (gratis) |
| Supabase | Free | $0 (gratis) |
| Mercado Pago | - | 3.5% comisión por transacción |
| WhatsApp Business | Meta Directo | $0 (gratis) |
| n8n | Cloud Basic | $20 |
| **TOTAL MÍNIMO** | | **$20/mes** |

**Nota**: Los costos aumentan con el uso. Mercado Pago cobra 3.5% de comisión sobre cada transacción.

---

## ⏱️ TIEMPO TOTAL ESTIMADO

- **Fase 1 (Bloqueadores)**: 5-10 días
- **Fase 2 (Esenciales)**: 1-2 días
- **Fase 3 (Mejoras)**: 5-7 días

**TOTAL**: 2-3 semanas (dependiendo de aprobaciones externas)

---

## 🎯 CONCLUSIÓN

**Para empezar a generar ingresos, se necesitan MÍNIMO**:

1. ✅ Supabase configurado
2. ✅ Deploy a Vercel
3. ✅ Mercado Pago configurado (producción)
4. ✅ WhatsApp Business API configurado
5. ✅ Webhooks públicos funcionando

**Sin estos 5 componentes, el sistema NO puede generar ingresos reales.**

Los demás componentes (suscripciones, n8n, AFIP, email) son mejoras que se pueden agregar después de tener el sistema básico funcionando.

---

**Cursor, este es el roadmap completo. El sistema está listo a nivel de código, pero necesita estas configuraciones externas para activarse y empezar a facturar. 💰🚀**






