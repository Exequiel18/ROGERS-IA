# ✅ CHECKLIST: AUTONOMÍA COMPLETA - ROGERS IA

**Objetivo**: Sistema 100% autónomo y operativo  
**Tiempo estimado**: 3-4 horas

---

## 🔴 FASE 1: CRÍTICO (Sin esto, NO funciona) - 30 minutos

### 1.1 Variables de Entorno
- [ ] Crear `.env.local` desde `env.example`
- [ ] Configurar `OPENAI_API_KEY` (obtener de https://platform.openai.com/api-keys)
- [ ] Configurar `NEXT_PUBLIC_SUPABASE_URL` (de Supabase Dashboard)
- [ ] Configurar `SUPABASE_SERVICE_ROLE_KEY` (de Supabase Dashboard)
- [ ] Configurar `MERCADOPAGO_ACCESS_TOKEN` (de Mercado Pago Dashboard)
- [ ] Verificar que `.env.local` esté en `.gitignore`

**Comando**:
```bash
cp env.example .env.local
# Editar .env.local con tus credenciales
```

---

### 1.2 Migraciones de Supabase
- [ ] Ir a Supabase Dashboard → SQL Editor
- [ ] Ejecutar `supabase/migrations/ALL_MIGRATIONS_CONSOLIDATED.sql`
- [ ] Verificar que se crearon las tablas:
  - `users`
  - `clients`
  - `knowledge_base`
  - `agent_logs`
  - `valor_tracking`
  - `conversaciones`
  - `afip_compliance`
- [ ] Verificar extensión `vector` instalada

**Verificación**:
```sql
-- Ejecutar en Supabase SQL Editor
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';
```

---

## 🟡 FASE 2: IMPORTANTE (Sistema funciona pero limitado) - 1 hora

### 2.1 Datos de Knowledge Base
- [ ] Crear usuario de prueba en Supabase Auth
- [ ] Obtener `user_id` del usuario creado
- [ ] Ejecutar script de carga de datos:

```bash
npm run load:business-data <user-id>
```

**O manualmente**:
```bash
POST http://localhost:3000/api/knowledge/load
Content-Type: application/json

{
  "userId": "tu-user-id",
  "content": "Precio de consultoría: $50,000 ARS. Incluye AI Audit completo.",
  "type": "precio",
  "category": "servicios"
}
```

**Datos mínimos a cargar**:
- [ ] Precio de consultoría
- [ ] Precio de servicios principales
- [ ] Descripción de servicios
- [ ] FAQs sobre ROGERS IA
- [ ] Información de compliance (DFE, AFIP)
- [ ] Explicación de 4 Números Mágicos

---

### 2.2 Autenticación
- [ ] Crear `src/app/(auth)/login/page.tsx`
- [ ] Crear `src/app/(auth)/register/page.tsx`
- [ ] Crear `src/app/(auth)/layout.tsx`
- [ ] Implementar login con Supabase Auth
- [ ] Implementar registro con Supabase Auth
- [ ] Conectar botones de landing page (`src/app/page.tsx`)

**Verificación**:
- [ ] Probar registro de nuevo usuario
- [ ] Probar login con usuario existente
- [ ] Verificar redirección a dashboard después de login

---

### 2.3 Integración Mercado Pago
- [ ] Crear aplicación en Mercado Pago Dashboard
- [ ] Obtener `ACCESS_TOKEN` (producción o test)
- [ ] Configurar en `.env.local`:
  - `MERCADOPAGO_ACCESS_TOKEN`
  - `MERCADOPAGO_PUBLIC_KEY`
- [ ] Probar generación de link de pago:

```bash
POST http://localhost:3000/api/mercadopago/create-payment
Content-Type: application/json

{
  "amount": 1000,
  "description": "Test payment"
}
```

---

## 🟢 FASE 3: OPCIONAL (Mejoras) - 1-2 horas

### 3.1 Configuración n8n
- [ ] Instalar n8n (local o cloud)
- [ ] Configurar en `.env.local`:
  - `N8N_API_URL`
  - `N8N_API_KEY`
- [ ] Crear workflow básico de nurturing
- [ ] Crear workflow de Kill Criteria (cada 24h)
- [ ] Probar conexión:

```bash
POST http://localhost:3000/api/n8n/test
```

---

### 3.2 Integración WhatsApp Business
- [ ] Configurar WhatsApp Business API (Meta Tech Provider)
- [ ] Obtener tokens:
  - `WHATSAPP_ACCESS_TOKEN`
  - `WHATSAPP_PHONE_NUMBER_ID`
  - `WHATSAPP_BUSINESS_ACCOUNT_ID`
- [ ] Configurar webhook en Meta Dashboard
- [ ] Agregar variables a `.env.local`

---

### 3.3 Configuración AFIP/ARCA
- [ ] Obtener certificados AFIP (`.pem`)
- [ ] Guardar certificados en `./certs/`
- [ ] Configurar en `.env.local`:
  - `AFIP_CUIT`
  - `AFIP_CERT_PATH=./certs/afip_cert.pem`
  - `AFIP_KEY_PATH=./certs/afip_key.pem`
  - `AFIP_ENVIRONMENT=testing`
- [ ] Probar con Wizard Fiscal: `/dashboard/configuracion/fiscal`

---

### 3.4 Deployment a Vercel
- [ ] Conectar repositorio a Vercel
- [ ] Configurar variables de entorno en Vercel Dashboard
- [ ] Configurar build command: `npm run build`
- [ ] Desplegar
- [ ] Configurar webhooks públicos:
  - Mercado Pago: `https://tu-dominio.vercel.app/api/webhooks/mercadopago`
  - WhatsApp: `https://tu-dominio.vercel.app/api/webhooks/whatsapp`
  - n8n: `https://tu-dominio.vercel.app/api/webhooks/n8n`

---

## 🧪 VERIFICACIÓN FINAL

### Sistema Funcional
- [ ] Servidor inicia sin errores: `npm run dev`
- [ ] Landing page carga: `http://localhost:3000`
- [ ] Dashboard carga: `http://localhost:3000/dashboard`
- [ ] Estado del sistema: `http://localhost:3000/dashboard/status` muestra 6/6 validaciones ✅

### ToolLoopAgent Funcional
- [ ] Probar ToolLoopAgent:
```bash
POST http://localhost:3000/api/agents/tool-loop
Content-Type: application/json

{
  "userId": "tu-user-id",
  "prompt": "Cliente pregunta por precios. Califica el lead."
}
```
- [ ] Verificar que razona automáticamente
- [ ] Verificar que califica lead usando Scoring Determinista

### Generación de Valor
- [ ] Probar generación de link de pago
- [ ] Verificar que se guarda en `valor_tracking`
- [ ] Verificar que aparece en dashboard: `/dashboard`

---

## 📊 ESTADO DE COMPLETITUD

**Después de completar Fase 1**: Sistema funciona básicamente (60%)  
**Después de completar Fase 2**: Sistema funciona completamente (90%)  
**Después de completar Fase 3**: Sistema 100% autónomo y en producción (100%)

---

## 🚀 COMANDOS RÁPIDOS

```bash
# 1. Verificar Node.js
node -v
npm -v

# 2. Instalar dependencias (si no están)
npm install

# 3. Crear .env.local
cp env.example .env.local
# Editar .env.local

# 4. Ejecutar migraciones
npm run migrations:execute

# 5. Cargar datos iniciales
npm run load:business-data <user-id>

# 6. Iniciar servidor
npm run dev

# 7. Verificar sistema
# Abrir: http://localhost:3000/dashboard/status
```

---

## ⚠️ PROBLEMAS COMUNES

### Error: "OPENAI_API_KEY is not defined"
**Solución**: Verificar que `.env.local` existe y tiene `OPENAI_API_KEY` configurado

### Error: "Cannot connect to Supabase"
**Solución**: Verificar `NEXT_PUBLIC_SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` en `.env.local`

### Error: "Table does not exist"
**Solución**: Ejecutar migraciones de Supabase

### Error: "IA responde genéricamente"
**Solución**: Cargar datos en `knowledge_base` usando `npm run load:business-data`

---

**Última actualización**: 2024  
**Estado**: ✅ Checklist listo para ejecutar








