# ⚡ Instalación NVM + Node.js - Resumen Ejecutivo

## 🎯 Objetivo
Instalar Node.js usando NVM (Node Version Manager) - la solución estándar de la industria que evita problemas de permisos.

---

## 🚀 Instalación en 3 Pasos

### Paso 1: Ejecutar Script Automático

**PowerShell como Administrador:**
```powershell
cd "C:\Users\Exequiel rogers\Desktop\ROGERS IA"
.\instalar-nvm-nodejs.ps1
```

### Paso 2: Seguir Instrucciones en Pantalla

El script:
- ✅ Descarga NVM automáticamente
- ✅ Instala Node.js LTS
- ✅ Configura el PATH

### Paso 3: Reiniciar Terminal

```powershell
# Cerrar PowerShell completamente
# Abrir nueva terminal
# Verificar:
node --version
npm --version
```

---

## 📋 Si el Script Falla: Instalación Manual

### 1. Descargar NVM
- URL: https://github.com/coreybutler/nvm-windows/releases
- Archivo: **nvm-setup.exe** (última versión)
- Ejecutar instalador

### 2. Instalar Node.js LTS
```powershell
# Reiniciar PowerShell primero
nvm install lts
nvm use lts
```

### 3. Verificar
```powershell
node --version
npm --version
```

---

## ✅ Verificación Final

```powershell
node --version    # Debe mostrar: v20.x.x
npm --version     # Debe mostrar: 10.x.x
nvm list          # Debe mostrar versiones instaladas
```

---

## 📚 Documentación Completa

Para más detalles, ver: `GUIA_INSTALACION_NVM.md`








