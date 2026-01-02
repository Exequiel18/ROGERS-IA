# 🚀 ROGERS IA - Operador Proactivo para Empresas

**Sistema de ventas autónomo** que genera **Unidades de Valor** (ventas y turnos) mediante inteligencia artificial y automatización para empresas en Argentina.

[![Next.js](https://img.shields.io/badge/Next.js-14+-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3+-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-2.39+-green?logo=supabase)](https://supabase.com/)
[![BMAD Compliant](https://img.shields.io/badge/BMAD-100%25-brightgreen)](./README_TECNICO.md)

---

## ✨ Características Principales

- 🤖 **Framework Multi-Agente**: Sistema agéntico Always-On con orquestación automática
- 🧠 **RAG Engine**: Contexto inteligente con búsqueda vectorial en Supabase
- 💰 **Mercado Pago**: Integración completa para pagos en ARS
- 📱 **WhatsApp Business**: Automatización de conversaciones y ventas
- 🛡️ **Compliance Argentina**: AFIP/ARCA (RG 4290/91) y Ley 25.326
- ⚡ **TTFV < 3 minutos**: Onboarding optimizado para primera victoria rápida
- 🎨 **Diseño Profesional**: Estética Argentina 2025 con accesibilidad de guerrilla

---

## 🚀 Inicio Rápido

### Prerrequisitos

- **Node.js** 18+ y **npm** 9+
- Cuenta de **Supabase** (gratis)
- (Opcional) Cuenta de **n8n Cloud** para orquestación avanzada
- (Opcional) **Mercado Pago** para pagos en producción

### Instalación

1. **Clonar repositorio** (si aplica):

```bash
git clone <tu-repositorio>
cd rogers-ia
```

1. **Instalar dependencias**:

```bash
npm install
```

1. **Configurar variables de entorno**:

```bash
# Copiar archivo de ejemplo
cp env.example .env.local

# Editar .env.local con tus credenciales
# Ver sección "Variables de Entorno" más abajo
```

1. **Ejecutar en desarrollo**:

```bash
npm run dev
```

1. **Abrir en navegador**:

```
http://localhost:3000
```

---

## 📋 Variables de Entorno

### Variables Críticas (Mínimo para funcionar)

Crea un archivo `.env.local` en la raíz del proyecto:

```env
# Supabase (OBLIGATORIO)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY

# Base de Datos (OBLIGATORIO)
DATABASE_URL=postgresql://postgres:[PASSWORD]@db.xxxxx.supabase.co:5432/postgres
SUPABASE_DB_URL=postgresql://postgres:[PASSWORD]@db.xxxxx.supabase.co:5432/postgres

# Aplicación
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

### Variables Opcionales (Para funcionalidad completa)

```env
# Mercado Pago (Para pagos)
MERCADOPAGO_ACCESS_TOKEN=APP_USR-XXXXX
MERCADOPAGO_PUBLIC_KEY=APP_USR-XXXXX
MERCADOPAGO_WEBHOOK_SECRET=tu_webhook_secret

# WhatsApp Business (Para automatización)
WHATSAPP_ACCESS_TOKEN=EAABwzLixnjYBO...
WHATSAPP_PHONE_NUMBER_ID=123456789012345
WHATSAPP_BUSINESS_ACCOUNT_ID=123456789012345
WHATSAPP_VERIFY_TOKEN=tu_verify_token_secreto

# n8n (Para orquestación avanzada)
N8N_API_URL=https://tu-n8n-instance.app.n8n.cloud
N8N_API_KEY=tu_api_key
N8N_MCP_ENDPOINT=https://tu-n8n-instance.app.n8n.cloud/mcp-server/http

# OpenAI (Para IA)
OPENAI_API_KEY=sk-xxxxx

# AFIP (Para compliance fiscal)
AFIP_CUIT=20-12345678-9
AFIP_ENVIRONMENT=testing

# Security
NEXTAUTH_SECRET=generar_con_openssl_rand_base64_32
NEXTAUTH_URL=http://localhost:3000
CRON_SECRET=generar_con_openssl_rand_base64_32
```

### Obtener Credenciales

Ver **[LINKS_CREDENCIALES.md](./LINKS_CREDENCIALES.md)** para guía completa de dónde obtener cada credencial.

---

## 🛠️ Comandos Disponibles

### Desarrollo

```bash
npm run dev              # Servidor de desarrollo (http://localhost:3000)
npm run build           # Build de producción
npm run start           # Servidor de producción (después de build)
npm run lint            # Linter de código
npm run type-check      # Verificación de tipos TypeScript
```

### Agentes y Construcción

```bash
npm run construction    # Ejecutar plan de construcción completo
npm run demo            # Demo de agentes en tiempo real
npm run activate:system # Activar sistema completo
npm run activate:orchestrator # Activar orquestador n8n
```

### Testing y Verificación

```bash
npm run test:system     # Test completo del sistema
npm run diagnose:connection # Diagnosticar conexiones
npm run verify:webhooks # Verificar webhooks post-deploy
```

### Despliegue

```bash
npm run deploy          # Despliegue completo
npm run deploy:vercel   # Desplegar a Vercel
npm run sync:vercel     # Sincronizar con Vercel
```

---

## 🚀 Despliegue a Vercel

### Pasos Rápidos

1. **Verificar build local**:

```bash
npm run build
```

1. **Conectar repositorio a Vercel**:
   - Ir a [Vercel Dashboard](https://vercel.com/dashboard)
   - Click "Add New..." → "Project"
   - Importar tu repositorio

2. **Configurar variables de entorno en Vercel**:
   - Settings → Environment Variables
   - Agregar todas las variables de `.env.local`
   - **IMPORTANTE**: Actualizar `NEXT_PUBLIC_APP_URL` después del primer deploy con la URL real de Vercel

3. **Deploy**:
   - Click "Deploy"
   - Esperar build (2-5 minutos)
   - Obtener URL: `https://tu-proyecto.vercel.app`

4. **Configurar Webhooks** (después del deploy):
   - **Mercado Pago**: `https://tu-proyecto.vercel.app/api/webhooks/mercadopago`
   - **WhatsApp**: `https://tu-proyecto.vercel.app/api/webhooks/whatsapp`
   - **n8n**: `https://tu-proyecto.vercel.app/api/webhooks/n8n`

### Documentación Completa

Ver **[GUIA_DEPLOY_VERCEL_WEBHOOKS.md](./GUIA_DEPLOY_VERCEL_WEBHOOKS.md)** para guía detallada paso a paso.

---

## 🎨 Diseño y Accesibilidad

### Estética Argentina 2025

- ✅ **Grises Profundos**: Uso de `#121212` en lugar de negro puro (`#000000`) para evitar fatiga visual
- ✅ **Tipografía Pro**: Lato (cuerpo) y Poppins (títulos) con fallback a SF Pro (iOS) / Roboto (Android)
- ✅ **Micro-interacciones**: Feedback visual inmediato en todas las acciones
- ✅ **Estados de carga**: Indicadores visuales durante operaciones asíncronas

### Accesibilidad de Guerrilla

- ✅ **Botones críticos**: Mínimo 56dp (h-14 en Tailwind) para acciones principales
- ✅ **Botones estándar**: Mínimo 48dp (h-12 en Tailwind) para todas las acciones
- ✅ **Targets de toque**: Todos los elementos interactivos cumplen estándares WCAG
- ✅ **Contraste**: Cumple estándares de accesibilidad visual

### Time To First Value (TTFV)

- ✅ **Onboarding optimizado**: Máximo 2 pasos (completa en < 3 minutos)
- ✅ **Detección automática**: Rubro del negocio detectado automáticamente
- ✅ **Configuración rápida**: WhatsApp configurado con un solo clic
- ✅ **Primera victoria**: Link de pago generado automáticamente al completar onboarding

---

## 📚 Documentación Técnica

- **[README_TECNICO.md](./README_TECNICO.md)** - Documentación técnica completa
- **[ENTORNO_OPERADOR.md](./ENTORNO_OPERADOR.md)** - Configuración 95/5 Logic
- **[docs/DEEP_RESEARCH_PACK.md](./docs/DEEP_RESEARCH_PACK.md)** - Contexto unificado para RAG Engine
- **[docs/AGENTIC_FRAMEWORK.md](./docs/AGENTIC_FRAMEWORK.md)** - Framework Multi-Agente
- **[MONITOREO_COMPLETO.md](./MONITOREO_COMPLETO.md)** - Sistema de monitoreo BMAD
- **[GUIA_DEPLOY_VERCEL_WEBHOOKS.md](./GUIA_DEPLOY_VERCEL_WEBHOOKS.md)** - Guía de despliegue

---

## 🛠️ Stack Tecnológico

- **Framework**: Next.js 14+ (App Router)
- **Lenguaje**: TypeScript 5.3+
- **Estilos**: Tailwind CSS 3.4+
- **Base de Datos**: Supabase (PostgreSQL + Vectors)
- **Autenticación**: Supabase Auth
- **Orquestación**: n8n Cloud
- **Pagos**: Mercado Pago SDK
- **IA**: OpenAI API + RAG Engine

---

## 🇦🇷 Compliance Argentina

- ✅ **AFIP/ARCA**: Cumplimiento RG 4290/91
- ✅ **Protección de Datos**: Ley 25.326
- ✅ **Pagos**: Integración con Mercado Pago (ARS)
- ✅ **Facturación**: Sistema de facturación electrónica

---

## 📊 Dashboards Disponibles

Una vez iniciado el servidor, accede a:

- **Dashboard Principal**: <http://localhost:3000/dashboard>
- **Estado del Sistema**: <http://localhost:3000/dashboard/status>
- **Demo de Agentes**: <http://localhost:3000/dashboard/demo>
- **Monitoreo**: <http://localhost:3000/dashboard/monitoring>
- **Configuración**: <http://localhost:3000/dashboard/configuracion>

---

## 🔧 Solución de Problemas

### Error: Variables de entorno no configuradas

Verifica que `.env.local` existe y contiene las variables mínimas:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

### Error: Node.js no encontrado

1. Verificar instalación: `node --version`
2. Si no está instalado, ejecutar: `.\solucionar-nodejs-definitivo.ps1` (Windows)
3. Reiniciar terminal después de instalar

### Error: Puerto 3000 ocupado

```bash
# Ver qué proceso usa el puerto
netstat -ano | findstr :3000

# O cambiar puerto en package.json
# "dev": "next dev -p 3001"
```

### Error: Build falla en Vercel

1. Verificar que `npm run build` funciona localmente
2. Revisar logs en Vercel Dashboard
3. Verificar que todas las variables de entorno están configuradas
4. Verificar que `package.json` tiene todas las dependencias

---

## 📝 Licencia

Privado - ROGERS IA

---

## 🤝 Soporte

Para problemas o preguntas:

1. Revisar documentación técnica
2. Verificar logs en consola
3. Ejecutar `npm run diagnose:connection` para diagnóstico

---

**Desarrollado con ❤️ para empresas en Argentina**
