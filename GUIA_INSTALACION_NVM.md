# 🚀 Guía de Instalación: NVM + Node.js (Estrategia Senior)

## ¿Por qué NVM en lugar del instalador directo?

El **Node Version Manager (NVM)** es la solución estándar en la industria para manejar Node.js porque:

- ✅ **Evita problemas de permisos** - No requiere acceso de administrador constante
- ✅ **Permite cambiar versiones fácilmente** - Útil cuando diferentes proyectos requieren diferentes versiones
- ✅ **Instalación más limpia** - No modifica el PATH del sistema de forma permanente
- ✅ **Recomendado por la comunidad** - Usado por desarrolladores senior en todo el mundo

---

## 📋 Instalación Rápida (Automática)

### Opción 1: Script Automático (Recomendado)

1. **Abrir PowerShell como Administrador:**
   - Click derecho en PowerShell
   - "Ejecutar como Administrador"

2. **Ejecutar el script:**
   ```powershell
   cd "C:\Users\Exequiel rogers\Desktop\ROGERS IA"
   .\instalar-nvm-nodejs.ps1
   ```

3. **Seguir las instrucciones en pantalla:**
   - El script descargará e instalará NVM automáticamente
   - Luego instalará Node.js LTS
   - Te pedirá confirmación en algunos pasos

4. **Reiniciar PowerShell:**
   - Cierra completamente PowerShell
   - Abre una nueva terminal
   - Verifica: `node --version && npm --version`

---

## 📋 Instalación Manual (Si el script falla)

### Paso 1: Descargar NVM para Windows

1. Visita: https://github.com/coreybutler/nvm-windows/releases
2. Descarga el archivo: **nvm-setup.exe** (última versión)
3. Ejecuta el instalador
4. Durante la instalación:
   - ✅ Acepta la ubicación por defecto
   - ✅ Marca "Add to PATH" (si aparece la opción)
   - ✅ Completa la instalación

### Paso 2: Instalar Node.js LTS

1. **Cierra y vuelve a abrir PowerShell/CMD** (importante para cargar NVM)

2. **Instalar Node.js LTS:**
   ```powershell
   nvm install lts
   ```

3. **Activar Node.js LTS:**
   ```powershell
   nvm use lts
   ```

4. **Verificar instalación:**
   ```powershell
   node --version
   npm --version
   ```

---

## 🔧 Comandos Útiles de NVM

Una vez instalado NVM, puedes usar estos comandos:

```powershell
# Ver versiones instaladas
nvm list

# Instalar una versión específica
nvm install 20.11.0

# Usar una versión específica
nvm use 20.11.0

# Instalar y usar la última versión LTS
nvm install lts
nvm use lts

# Ver versión actual
node --version
npm --version
```

---

## ⚠️ Solución de Problemas

### Error: "nvm no se reconoce como comando"

**Causa:** NVM no está en el PATH o PowerShell no se reinició.

**Solución:**
1. Cierra completamente PowerShell/CMD
2. Abre una nueva terminal
3. Intenta nuevamente: `nvm --version`

Si aún no funciona:
```powershell
# Verificar si NVM está instalado
Test-Path "$env:APPDATA\nvm\nvm.exe"
Test-Path "$env:ProgramFiles\nvm\nvm.exe"

# Si está instalado, agregar manualmente al PATH (solo para esta sesión)
$env:Path += ";$env:APPDATA\nvm"
```

### Error: "Permission denied" al instalar Node.js

**Causa:** Problemas de permisos con NVM.

**Solución:**
1. Ejecuta PowerShell como Administrador
2. Ejecuta: `nvm install lts`
3. Luego: `nvm use lts`

### Node.js instalado pero no funciona después de reiniciar

**Causa:** NVM necesita activarse en cada nueva terminal.

**Solución:**
Agrega al final de tu `$PROFILE` de PowerShell (ejecuta: `notepad $PROFILE`):

```powershell
# Cargar NVM automáticamente
$nvmPath = "$env:APPDATA\nvm"
if (Test-Path "$nvmPath\nvm.exe") {
    $env:Path = "$nvmPath;$env:Path"
    nvm use lts 2>&1 | Out-Null
}
```

---

## ✅ Verificación Final

Después de la instalación, verifica que todo funcione:

```powershell
# Verificar NVM
nvm --version

# Verificar Node.js
node --version
# Debe mostrar algo como: v20.11.0

# Verificar npm
npm --version
# Debe mostrar algo como: 10.2.4

# Verificar que puedes instalar paquetes
npm install --global typescript
tsc --version
```

---

## 🎯 Próximos Pasos

Una vez que Node.js esté instalado correctamente:

1. **Instalar dependencias del proyecto:**
   ```powershell
   cd "C:\Users\Exequiel rogers\Desktop\ROGERS IA"
   npm install
   ```

2. **Configurar variables de entorno:**
   ```powershell
   npm run setup:env
   ```

3. **Iniciar el servidor de desarrollo:**
   ```powershell
   npm run dev
   ```

---

## 📚 Referencias

- **NVM para Windows:** https://github.com/coreybutler/nvm-windows
- **Node.js Oficial:** https://nodejs.org/
- **Documentación npm:** https://docs.npmjs.com/

---

## 🔄 Alternativa: Docker (Avanzado)

Si NVM no funciona o prefieres un entorno completamente aislado, puedes usar Docker:

1. Instala Docker Desktop: https://www.docker.com/products/docker-desktop
2. Cursor puede configurarse para trabajar dentro de contenedores Docker
3. Esto asegura un entorno "limpio" sin conflictos

*Nota: Docker requiere más recursos del sistema y una configuración adicional de Cursor.*








