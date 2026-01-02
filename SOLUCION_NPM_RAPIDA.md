# ⚡ SOLUCIÓN RÁPIDA - npm no encontrado

## 🔍 DIAGNÓSTICO

**Problema**: Node.js no está instalado o no está en el PATH de Windows.

**Evidencia**: 
- `node.exe` encontrado solo en Cursor (no es Node.js completo)
- `npm` no disponible en PATH
- PowerShell no reconoce el comando `npm`

---

## ✅ SOLUCIÓN INMEDIATA (5 minutos)

### Opción 1: Instalar Node.js (Recomendado)

1. **Descargar Node.js LTS**:
   - URL: https://nodejs.org/
   - Versión: LTS (v20.x o superior)
   - Descargar el instalador `.msi` para Windows

2. **Instalar**:
   - Ejecutar el instalador
   - ✅ Marcar "Add to PATH" durante la instalación
   - Completar la instalación

3. **Verificar**:
   - Cerrar y reabrir VS Code completamente
   - Abrir nueva terminal (Ctrl + `)
   - Ejecutar:
     ```powershell
     node -v
     npm -v
     ```

4. **Instalar dependencias**:
   ```powershell
   npm install
   ```

---

### Opción 2: Usar Node.js desde Microsoft Store

1. **Abrir Microsoft Store**
2. **Buscar**: "Node.js"
3. **Instalar**: Node.js LTS
4. **Cerrar y reabrir VS Code**
5. **Ejecutar**: `npm install`

---

### Opción 3: Usar nvm-windows (Para desarrolladores avanzados)

Si ya tienes nvm-windows instalado:

```powershell
nvm install 20
nvm use 20
npm install
```

---

## 🎯 VERIFICACIÓN POST-INSTALACIÓN

Después de instalar Node.js, verifica:

```powershell
# Debe mostrar versión (ej: v20.11.0)
node -v

# Debe mostrar versión (ej: 10.2.4)
npm -v

# Debe estar en el directorio correcto
cd "C:\Users\Exequiel rogers\Desktop\ROGERS IA"

# Debe ejecutar sin errores
npm install
```

---

## 📋 DEPENDENCIAS QUE SE INSTALARÁN

Cuando ejecutes `npm install`, se instalarán:

- ✅ `ai@^6.0.0` - AI SDK 6 de Vercel
- ✅ `@ai-sdk/openai@^1.0.0` - Integración OpenAI
- ✅ Todas las demás dependencias del proyecto

**Tiempo estimado**: 1-2 minutos

---

## 🚀 PRÓXIMOS PASOS DESPUÉS DE npm install

1. **Configurar OPENAI_API_KEY** en `.env.local`
2. **Cargar datos del negocio**: `npm run load:business-data <user-id>`
3. **Probar ToolLoopAgent**: `POST /api/agents/tool-loop`
4. **Verificar Dashboard**: `http://localhost:3000/dashboard`

---

## ⚠️ SI SIGUE SIN FUNCIONAR

1. **Verificar PATH manualmente**:
   ```powershell
   $env:PATH -split ';' | Select-String -Pattern "node"
   ```

2. **Agregar Node.js al PATH manualmente**:
   - Buscar Node.js instalado (generalmente en `C:\Program Files\nodejs\`)
   - Agregar al PATH del sistema

3. **Reiniciar VS Code completamente**

---

**Generado por**: Senior AI Transformation Partner (AITP)  
**Prioridad**: Eficiencia Operativa  
**Tiempo estimado**: 5 minutos  
**Estado**: ⚠️ **NODE.JS REQUERIDO - INSTALAR PRIMERO**













