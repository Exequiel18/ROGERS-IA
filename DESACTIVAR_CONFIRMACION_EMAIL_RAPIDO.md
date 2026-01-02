# ⚡ DESACTIVAR CONFIRMACIÓN DE EMAIL - 2 MINUTOS

## 🚀 PASOS RÁPIDOS

### 1. Ir a Supabase Dashboard
**Link directo:** https://app.supabase.com

### 2. Seleccionar tu proyecto
- Click en tu proyecto (si no lo ves, buscarlo en la lista)

### 3. Ir a Authentication Settings
- Menú izquierdo: Click en **"Authentication"**
- Click en **"Settings"** (o "Providers" → "Email")

### 4. Desactivar confirmación
- Buscar: **"Enable email confirmations"** (toggle switch)
- **DESACTIVAR** (toggle a OFF/gris)
- Scroll abajo y click en **"Save"**

### 5. Listo ✅
- Ahora podés loguearte sin confirmar email
- Volver a: http://localhost:3000/login
- Intentar iniciar sesión de nuevo

---

## 📸 DONDE ESTÁ (si no lo encontrás)

En Supabase Dashboard:
```
Proyecto → Authentication → Settings → Email Auth
```

O buscar en la página de Settings:
- "Email confirmations"
- "Confirm email"
- "Enable email confirmations"

---

## ⚠️ IMPORTANTE

Esto es para **DESARROLLO**. Cuando vayas a producción, podés activarlo de nuevo para seguridad.

**Para activarlo después:**
- Mismo lugar: Authentication → Settings
- Activar el toggle de "Enable email confirmations"
- Save

---

## ✅ VERIFICAR QUE FUNCIONA

1. Ir a: http://localhost:3000/login
2. Loguearte con tu email y contraseña
3. Si funciona → ✅ Listo, podés continuar
4. Si sigue dando error → Verificá que guardaste los cambios en Supabase

---

**TIEMPO TOTAL: 2 minutos**




