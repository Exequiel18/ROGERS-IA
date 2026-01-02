# 🔧 Solución: Node.js no está en PATH

## ⚡ Solución Rápida (2 minutos)

### Opción 1: Script Automático (Recomendado)

Ejecuta este comando en PowerShell:

```powershell
.\solucionar-path-nodejs.ps1
```

Este script:
- ✅ Busca Node.js automáticamente
- ✅ Lo agrega al PATH del usuario (no requiere admin)
- ✅ Actualiza el PATH de la sesión actual
- ✅ Verifica que funcione

**Si no funciona**, ejecuta el script completo como Administrador:

```powershell
# Click derecho en PowerShell > Ejecutar como Administrador
.\instalar-nodejs-y-path.ps1
```

---

### Opción 2: Manual (Si los scripts no funcionan)

1. **Encontrar dónde está Node.js instalado:**
   ```powershell
   Get-ChildItem -Path "C:\Program Files" -Filter "node.exe" -Recurse -ErrorAction SilentlyContinue
   ```

2. **Agregar al PATH manualmente:**
   - Presiona `Win + R`
   - Escribe: `sysdm.cpl`
   - Ve a la pestaña "Opciones avanzadas"
   - Click en "Variables de entorno"
   - En "Variables del usuario", selecciona "Path" y click "Editar"
   - Click "Nuevo" y agrega la ruta donde está Node.js (ej: `C:\Program Files\nodejs`)
   - Click "Aceptar" en todas las ventanas

3. **Reiniciar la terminal:**
   - Cierra completamente PowerShell/CMD
   - Abre una nueva terminal
   - Verifica: `node --version`

---

### Opción 3: Reinstalar Node.js

Si Node.js no está instalado o está corrupto:

1. **Descargar Node.js LTS:**
   - URL: https://nodejs.org/
   - Descargar la versión LTS (v20.x o superior)
   - Instalador `.msi` para Windows

2. **Durante la instalación:**
   - ✅ **MARCAR**: "Add to PATH" (agregar al PATH)
   - ✅ Completar la instalación

3. **Verificar:**
   ```powershell
   node --version
   npm --version
   ```

---

## 🔍 Verificación

Después de aplicar la solución, verifica:

```powershell
# Debe mostrar la versión (ej: v20.11.0)
node --version

# Debe mostrar la versión (ej: 10.2.4)
npm --version

# Debe mostrar la ruta donde está Node.js
where.exe node
```

---

## ⚠️ Problemas Comunes

### "Node.js no encontrado"
- Node.js no está instalado
- Solución: Instalar desde https://nodejs.org/

### "Sigue sin funcionar después de agregar al PATH"
- La terminal no se ha reiniciado
- Solución: Cerrar completamente y abrir una nueva terminal

### "Funciona en esta terminal pero no en otras"
- El PATH solo se actualizó para el usuario, no para el sistema
- Solución: Ejecutar `.\instalar-nodejs-y-path.ps1` como Administrador

---

## 📝 Scripts Disponibles

1. **`solucionar-path-nodejs.ps1`** - Solución rápida sin admin
2. **`instalar-nodejs-y-path.ps1`** - Solución completa con admin (mejorado)

---

## ✅ Después de Solucionar

Una vez que Node.js esté en el PATH, puedes:

```powershell
# Instalar dependencias del proyecto
npm install

# Ejecutar el proyecto
npm run dev
```












