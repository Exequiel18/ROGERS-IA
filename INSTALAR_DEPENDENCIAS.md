# 📦 INSTALACIÓN DE DEPENDENCIAS - AI SDK 6

## ⚠️ IMPORTANTE

npm no está disponible en la sesión actual de PowerShell. Necesitas ejecutar el comando manualmente.

---

## 🚀 INSTRUCCIONES

### Opción 1: Terminal Nueva (Recomendado)

1. **Abre una nueva terminal de PowerShell o CMD**
2. **Navega al directorio del proyecto**:
   ```powershell
   cd "C:\Users\Exequiel rogers\Desktop\ROGERS IA"
   ```

3. **Ejecuta npm install**:
   ```powershell
   npm install
   ```

---

### Opción 2: Desde Visual Studio Code

1. **Abre el proyecto en VS Code**
2. **Abre la terminal integrada** (Ctrl + `)
3. **Ejecuta**:
   ```bash
   npm install
   ```

---

### Opción 3: Buscar Node.js Manualmente

Si npm sigue sin funcionar, verifica que Node.js esté instalado:

```powershell
# Verificar versión de Node.js
node --version

# Verificar versión de npm
npm --version
```

Si no están instalados, descarga Node.js desde: https://nodejs.org/

---

## 📋 DEPENDENCIAS A INSTALAR

El comando `npm install` instalará:

- ✅ `ai@^6.0.0` - AI SDK 6 de Vercel
- ✅ `@ai-sdk/openai@^1.0.0` - Integración OpenAI
- ✅ Todas las demás dependencias del proyecto

---

## ✅ VERIFICACIÓN

Después de ejecutar `npm install`, verifica que se instalaron correctamente:

```powershell
npm list ai
npm list @ai-sdk/openai
```

---

## 🎯 PRÓXIMOS PASOS

Una vez instaladas las dependencias:

1. ✅ Verifica que no haya errores
2. ✅ Configura `OPENAI_API_KEY` en `.env.local`
3. ✅ Prueba el ToolLoopAgent: `POST /api/agents/tool-loop`

---

**Generado por**: Senior AI Engineer  
**Fecha**: 2024













