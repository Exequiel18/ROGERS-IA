# ✅ SOLUCIÓN RÁPIDA: Email not confirmed

## 🚀 OPCIÓN 1: Desactivar confirmación de email (2 minutos) - RECOMENDADO

**Esto es para desarrollo. En producción activás la confirmación de nuevo.**

### Pasos:

1. **Ir a Supabase Dashboard:**
   - URL: https://app.supabase.com
   - Seleccionar tu proyecto

2. **Ir a Authentication Settings:**
   - Menú izquierdo: **Authentication**
   - Click en **Providers** o **Settings**
   - Buscar: **Email Auth** o **Email Provider**

3. **Desactivar confirmación:**
   - Buscar opción: **"Enable email confirmations"** o **"Confirm email"**
   - **DESACTIVAR** (toggle OFF)
   - Click en **Save**

4. **Probar login:**
   - Volver a: http://localhost:3000/login
   - Intentar iniciar sesión de nuevo
   - ✅ Debería funcionar ahora

---

## 🔧 OPCIÓN 2: Confirmar email manualmente (5 minutos)

Si ya te registraste y recibiste el email:

1. **Revisar tu email:**
   - Buscar email de Supabase
   - Click en el link de confirmación

2. **Si no recibiste el email:**
   - Ir a Supabase Dashboard
   - Authentication → Users
   - Buscar tu usuario
   - Click en los 3 puntos (...)
   - Seleccionar **"Send confirmation email"** o confirmar manualmente

3. **Confirmar manualmente en Dashboard:**
   - Authentication → Users
   - Buscar tu email
   - Editar usuario
   - Cambiar **"Email Confirmed"** a **true**
   - Guardar

---

## 🛠️ OPCIÓN 3: Crear nueva cuenta sin confirmación (1 minuto)

Si estás en desarrollo y no te importa crear una cuenta nueva:

1. Ir a: http://localhost:3000/register
2. Crear cuenta nueva
3. El código ya tiene lógica para auto-login en desarrollo

---

## ⚡ OPCIÓN RÁPIDA: Usar Supabase SQL Editor

Si querés confirmar el email directamente desde SQL:

1. Ir a Supabase Dashboard
2. SQL Editor
3. Ejecutar:

```sql
UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE email = 'tu-email@ejemplo.com';
```

Reemplazar `'tu-email@ejemplo.com'` con tu email real.

---

## 🎯 RECOMENDACIÓN

**Para desarrollo: OPCIÓN 1 (desactivar confirmación)**

Es la más rápida y no afecta nada. Cuando vayas a producción, la activás de nuevo.

---

## ✅ DESPUÉS DE SOLUCIONARLO

Una vez que puedas loguearte:
1. Ir a: http://localhost:3000/dashboard
2. Ver el componente "💰 Generar Link de Pago"
3. Generar tu primer link
4. ¡Cobrar! 💰




