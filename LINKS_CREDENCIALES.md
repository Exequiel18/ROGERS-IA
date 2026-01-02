# 🔑 LINKS PARA OBTENER CREDENCIALES - ROGERS IA

## 📋 Guía Rápida: Dónde Obtener Cada Credencial

---

## 1. 🔵 OPENAI API KEY (CRÍTICO)

**Link directo**: https://platform.openai.com/api-keys

**Pasos**:
1. Ingresar o crear cuenta en OpenAI
2. Ir a: API Keys (menú lateral)
3. Click en: "Create new secret key"
4. Copiar la key (empieza con `sk-`)
5. **IMPORTANTE**: Solo se muestra una vez, copiarla inmediatamente

**Variable en .env.local**:
```
OPENAI_API_KEY=sk-tu-key-aqui
```

---

## 2. 🟢 SUPABASE (CRÍTICO)

### 2.1 Crear Proyecto (si no tenés uno)
**Link**: https://supabase.com/dashboard

**Pasos**:
1. Crear cuenta o ingresar
2. Click en "New Project"
3. Elegir organización o crear una nueva
4. Completar: nombre, contraseña de BD, región (elegir más cercana a Argentina)
5. Esperar ~2 minutos a que se cree el proyecto

### 2.2 Obtener Credenciales
**Link**: Ir a tu proyecto → Settings → API

**URL directa**: `https://supabase.com/dashboard/project/[TU-PROJECT-ID]/settings/api`

**Pasos**:
1. En Settings → API encontrarás:
   - **Project URL** → Copiar a `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → Copiar a `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key → Copiar a `SUPABASE_SERVICE_ROLE_KEY` (⚠️ mantener privado)

**Variables en .env.local**:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 2.3 Obtener Contraseña de Base de Datos
**Link**: Settings → Database → Database Password

**URL directa**: `https://supabase.com/dashboard/project/[TU-PROJECT-ID]/settings/database`

**Pasos**:
1. Si no recordás la contraseña, click en "Reset database password"
2. Copiar la nueva contraseña
3. Usarla en `DATABASE_URL` reemplazando `[YOUR-PASSWORD]`

**Variable en .env.local**:
```
DATABASE_URL=postgresql://postgres:[TU-PASSWORD]@db.xxxxx.supabase.co:5432/postgres
SUPABASE_DB_URL=postgresql://postgres:[TU-PASSWORD]@db.xxxxx.supabase.co:5432/postgres
```

**Para obtener el host correcto**: En Settings → Database → Connection string, copiar el connection string completo

---

## 3. 💳 MERCADO PAGO (IMPORTANTE)

### 3.1 Crear Cuenta/Ingresar
**Link**: https://www.mercadopago.com.ar/developers/panel

**Pasos**:
1. Ingresar con tu cuenta de Mercado Pago
2. Si no tenés cuenta: https://www.mercadopago.com.ar/ (crear cuenta primero)

### 3.2 Crear Aplicación
**Link**: https://www.mercadopago.com.ar/developers/panel/app

**Pasos**:
1. Click en "Crear aplicación"
2. Nombre: "ROGERS IA" (o el que prefieras)
3. Seleccionar país: Argentina
4. Crear aplicación

### 3.3 Obtener Credenciales
**Link**: Ir a tu aplicación → Credenciales de prueba

**URL directa**: `https://www.mercadopago.com.ar/developers/panel/app/[APP-ID]/credentials`

**Pasos**:
1. En "Credenciales de prueba" encontrarás:
   - **Access Token** → Copiar a `MERCADOPAGO_ACCESS_TOKEN`
   - **Public Key** → Copiar a `MERCADOPAGO_PUBLIC_KEY`

**Variables en .env.local**:
```
MERCADOPAGO_ACCESS_TOKEN=TEST-xxxxx-xxxxx-xxxxx
MERCADOPAGO_PUBLIC_KEY=TEST-xxxxx-xxxxx-xxxxx
```

**Nota**: Las credenciales de prueba empiezan con `TEST-`. Para producción, usar credenciales de producción (mismo lugar, cambiar a "Credenciales de producción")

---

## 4. 🔐 NEXTAUTH SECRET (Generar)

**No necesitás link, generar con este comando**:

```powershell
# En PowerShell
openssl rand -base64 32
```

Si no tenés OpenSSL instalado, usar este generador online:
**Link**: https://generate-secret.vercel.app/32

**Variable en .env.local**:
```
NEXTAUTH_SECRET=tu-secret-generado-aqui
NEXTAUTH_URL=http://localhost:3000
```

---

## 5. 🔄 N8N (Opcional - para producción)

**Link**: https://n8n.io/

**Si querés hostear tu propia instancia**:
- Crear cuenta en n8n Cloud: https://n8n.io/pricing/
- O instalar localmente (para desarrollo, usar: http://localhost:5678)

**Variables en .env.local**:
```
N8N_API_URL=http://localhost:5678
N8N_API_KEY=tu-api-key-si-requiere
```

---

## 6. ✅ VERCEL (Ya configurado - opcional verificar)

Según el proyecto, ya tenés tokens configurados en `TOKENS_CONFIGURADOS.md`.

**Link Dashboard**: https://vercel.com/dashboard

**Variables** (ya deberían estar en .env.local):
```
VERCEL_API_TOKEN=vck_1QWrvXP3UnqAyYkx3oCXciYPJr6m4TzwOXvESfmKX1OX5GzNC5327uV0
VERCEL_TEAM_ID=summs2yEgAcyyUtvDFfhTLx7
VERCEL_PROJECT_ID=prj_AUjtJJtl3Z1igsUWU6NLYGJ59zJU
EXTERNAL_API_TOKEN=9WPMt4hLSMPj6mYHGiduWt9q
```

---

## 📝 ORDEN RECOMENDADO DE CONFIGURACIÓN

1. **OpenAI API Key** ⚡ (2 minutos)
2. **Supabase** ⚡ (5-10 minutos si creas proyecto nuevo)
3. **Mercado Pago** ⚡ (3-5 minutos)
4. **NextAuth Secret** ⚡ (1 minuto)
5. **N8N** (opcional, para más adelante)

---

## 🎯 RESUMEN DE LINKS

| Servicio | Link |
|----------|------|
| **OpenAI API Keys** | https://platform.openai.com/api-keys |
| **Supabase Dashboard** | https://supabase.com/dashboard |
| **Supabase API Settings** | Tu proyecto → Settings → API |
| **Supabase Database Settings** | Tu proyecto → Settings → Database |
| **Mercado Pago Developers** | https://www.mercadopago.com.ar/developers/panel |
| **Mercado Pago Crear App** | https://www.mercadopago.com.ar/developers/panel/app |
| **Generar Secret** | https://generate-secret.vercel.app/32 |
| **Vercel Dashboard** | https://vercel.com/dashboard |
| **n8n** | https://n8n.io/ (opcional) |

---

## ✅ CHECKLIST RÁPIDO

- [ ] OpenAI API Key obtenida
- [ ] Supabase proyecto creado (si no existía)
- [ ] Supabase: Project URL copiada
- [ ] Supabase: Anon Key copiada
- [ ] Supabase: Service Role Key copiada
- [ ] Supabase: Database Password obtenida
- [ ] Mercado Pago aplicación creada
- [ ] Mercado Pago: Access Token copiado
- [ ] Mercado Pago: Public Key copiada
- [ ] NextAuth Secret generado
- [ ] Todas las variables copiadas a .env.local
- [ ] Archivo .env.local guardado

---

**Una vez que tengas todas las credenciales, simplemente copiálas y pegálas en .env.local, luego guardá el archivo.**








