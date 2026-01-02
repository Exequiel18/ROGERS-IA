# 🔑 TOKENS CONFIGURADOS

## ✅ Credenciales Disponibles

### Vercel API
- **Team ID**: `summs2yEgAcyyUtvDFfhTLx7`
- **API Token**: `vck_1QWrvXP3UnqAyYkx3oCXciYPJr6m4TzwOXvESfmKX1OX5GzNC5327uV0`

### External API
- **Token**: `9WPMt4hLSMPj6mYHGiduWt9q`

---

## 🔧 Configuración Automática

Ejecutar el script de configuración:

```powershell
.\scripts\setup-vercel-token.ps1
```

Esto configurará automáticamente:
- ✅ `VERCEL_API_TOKEN`
- ✅ `VERCEL_TEAM_ID`
- ✅ `EXTERNAL_API_TOKEN`

---

## 📋 Variables de Entorno

### Desarrollo (.env.local)

```bash
VERCEL_API_TOKEN=vck_1QWrvXP3UnqAyYkx3oCXciYPJr6m4TzwOXvESfmKX1OX5GzNC5327uV0
VERCEL_TEAM_ID=summs2yEgAcyyUtvDFfhTLx7
EXTERNAL_API_TOKEN=9WPMt4hLSMPj6mYHGiduWt9q
```

### Producción (Vercel Dashboard)

1. Ir a: Vercel Dashboard → Tu Proyecto → Settings → Environment Variables
2. Agregar las 3 variables con los valores arriba
3. Seleccionar: **Production**, **Preview**, **Development**
4. Guardar

---

## 🧪 Probar Configuración

```bash
# Probar conexión con Vercel
curl http://localhost:3000/api/vercel/test

# Descubrir APIs disponibles
curl http://localhost:3000/api/vercel/discover
```

---

## 🔒 Seguridad

- ✅ Los tokens están en variables de entorno (no en código)
- ✅ El archivo `.env.local` está en `.gitignore`
- ✅ No compartir tokens públicamente
- ✅ Si un token se compromete, revocarlo inmediatamente

---

**Estado**: ✅ **TOKENS CONFIGURADOS - LISTO PARA USAR**












