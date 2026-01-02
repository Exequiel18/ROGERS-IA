# 🔑 CONFIGURACIÓN DE TOKEN DE VERCEL
## Configuración rápida con tus credenciales

> **"Configuración lista para usar tus proyectos de Vercel"**

---

## ✅ CREDENCIALES PROPORCIONADAS

- **Team ID**: `summs2yEgAcyyUtvDFfhTLx7`
- **API Token**: `vck_1QWrvXP3UnqAyYkx3oCXciYPJr6m4TzwOXvESfmKX1OX5GzNC5327uV0`

---

## 🔧 CONFIGURACIÓN

### Opción 1: Variables de Entorno en Vercel (Recomendado)

1. Ir a Vercel Dashboard → Tu Proyecto → Settings → Environment Variables
2. Agregar:

```bash
VERCEL_API_TOKEN=vck_1QWrvXP3UnqAyYkx3oCXciYPJr6m4TzwOXvESfmKX1OX5GzNC5327uV0
VERCEL_TEAM_ID=summs2yEgAcyyUtvDFfhTLx7
```

3. Seleccionar: **Production**, **Preview**, **Development**
4. Guardar

### Opción 2: Archivo .env.local (Desarrollo)

Crear archivo `.env.local` en la raíz del proyecto:

```bash
VERCEL_API_TOKEN=vck_1QWrvXP3UnqAyYkx3oCXciYPJr6m4TzwOXvESfmKX1OX5GzNC5327uV0
VERCEL_TEAM_ID=summs2yEgAcyyUtvDFfhTLx7
```

**⚠️ IMPORTANTE**: No commitees este archivo. Ya está en `.gitignore`.

---

## 🧪 PROBAR CONEXIÓN

### Opción 1: Endpoint de Prueba

```bash
# En desarrollo
curl http://localhost:3000/api/vercel/test

# En producción
curl https://tu-dominio.vercel.app/api/vercel/test
```

### Opción 2: Descubrir APIs

```bash
curl https://tu-dominio.vercel.app/api/vercel/discover
```

### Opción 3: Ver Servicios

```bash
curl https://tu-dominio.vercel.app/api/vercel/services
```

---

## ✅ RESPUESTA ESPERADA

Si todo está bien configurado, deberías ver:

```json
{
  "success": true,
  "message": "Conexión con Vercel API exitosa",
  "projects": [
    {
      "id": "proj_xxx",
      "name": "mi-proyecto",
      "url": "https://mi-proyecto.vercel.app",
      "alias": "mi-proyecto.com",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "totalProjects": 5,
  "teamId": "summs2yEgAcyyUtvDFfhTLx7",
  "hasToken": true
}
```

---

## 🚀 PRÓXIMOS PASOS

1. ✅ Configurar variables de entorno
2. ✅ Probar conexión con `/api/vercel/test`
3. ✅ Descubrir APIs con `/api/vercel/discover`
4. ✅ Integrar servicios en código

---

## 🔒 SEGURIDAD

- ✅ El token está en variables de entorno (no en código)
- ✅ El archivo `.env.local` está en `.gitignore`
- ✅ No compartas el token públicamente
- ✅ Si el token se compromete, revócalo en: https://vercel.com/account/tokens

---

**Estado**: ✅ **CREDENCIALES CONFIGURADAS - LISTO PARA USAR**












