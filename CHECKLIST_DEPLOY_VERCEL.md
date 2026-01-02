# ✅ CHECKLIST: DEPLOY A VERCEL

**Objetivo**: Habilitar webhooks públicos para activar sistema de ingresos  
**Tiempo Total**: 1-2 horas

---

## 📋 PRE-DEPLOY

- [ ] **Build local exitoso**
  ```bash
  npm run build
  ```
  - [ ] Sin errores de TypeScript
  - [ ] Sin errores de compilación

- [ ] **Repositorio Git configurado**
  - [ ] Código en GitHub/GitLab/Bitbucket
  - [ ] Últimos cambios commiteados y pusheados

- [ ] **Variables de entorno preparadas**
  - [ ] Revisar `env.example`
  - [ ] Tener valores listos para copiar

---

## 🚀 DEPLOY EN VERCEL

- [ ] **Cuenta de Vercel creada**
  - [ ] Ir a: https://vercel.com/signup
  - [ ] Verificar email

- [ ] **Proyecto importado**
  - [ ] Conectar repositorio
  - [ ] Framework detectado: Next.js
  - [ ] Configuración automática correcta

- [ ] **Variables de entorno configuradas**
  - [ ] `NEXT_PUBLIC_APP_URL` (actualizar después del primer deploy)
  - [ ] `NEXT_PUBLIC_SUPABASE_URL`
  - [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - [ ] `SUPABASE_SERVICE_ROLE_KEY`
  - [ ] `NODE_ENV=production`
  - [ ] `NEXTAUTH_SECRET` (generado)
  - [ ] `NEXTAUTH_URL` (igual a NEXT_PUBLIC_APP_URL)

- [ ] **Deploy inicial ejecutado**
  - [ ] Build exitoso
  - [ ] URL obtenida: `https://tu-proyecto.vercel.app`

- [ ] **NEXT_PUBLIC_APP_URL actualizado**
  - [ ] Variable actualizada con URL real
  - [ ] Redeploy ejecutado

---

## ✅ POST-DEPLOY

- [ ] **App accesible**
  ```bash
  curl https://tu-proyecto.vercel.app
  ```
  - [ ] Retorna HTML (200 OK)

- [ ] **Webhooks verificados**
  ```bash
  npm run verify:webhooks
  ```
  - [ ] WhatsApp: ✅
  - [ ] Mercado Pago: ✅
  - [ ] n8n: ✅
  - [ ] Health Check: ✅

- [ ] **Logs sin errores críticos**
  - [ ] Revisar Vercel Dashboard → Deployments → Logs
  - [ ] Sin errores 500
  - [ ] Sin errores de conexión a Supabase

---

## 🔗 CONFIGURACIÓN DE WEBHOOKS EXTERNOS

- [ ] **Mercado Pago Webhook configurado**
  - [ ] URL: `https://tu-proyecto.vercel.app/api/webhooks/mercadopago`
  - [ ] Eventos: `payment`, `merchant_order`
  - [ ] Secret copiado a Vercel como `MERCADOPAGO_WEBHOOK_SECRET`
  - [ ] Redeploy después de agregar secret

- [ ] **WhatsApp Webhook configurado**
  - [ ] URL: `https://tu-proyecto.vercel.app/api/webhooks/whatsapp`
  - [ ] Verify Token configurado en Meta
  - [ ] Verificación exitosa en Meta Dashboard
  - [ ] Eventos suscritos: `messages`, `message_status`

---

## 🎯 VERIFICACIÓN FINAL

- [ ] **Todos los webhooks responden**
- [ ] **Variables de entorno correctas**
- [ ] **Logs sin errores**
- [ ] **URL pública accesible**

---

## 📝 NOTAS

- **NEXT_PUBLIC_APP_URL**: Debe ser HTTPS (no HTTP)
- **Redeploy**: Necesario después de cambiar variables de entorno
- **Logs**: Monitorear en Vercel Dashboard para detectar errores temprano

---

**✅ Cuando todos los items estén completados, los webhooks estarán públicos y listos para recibir notificaciones.**






