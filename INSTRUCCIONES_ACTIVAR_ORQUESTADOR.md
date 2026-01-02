# 🚀 INSTRUCCIONES PARA ACTIVAR EL ORQUESTADOR

## ⚠️ Problema Detectado

Node.js no está instalado o no está en el PATH del sistema.

## ✅ Soluciones

### Opción 1: Instalar Node.js (Recomendado)

1. **Descargar Node.js**:
   - Ir a: https://nodejs.org/
   - Descargar la versión LTS (Long Term Support)
   - Instalar con opciones por defecto

2. **Verificar instalación**:
   ```powershell
   node --version
   npm --version
   ```

3. **Reiniciar PowerShell** después de instalar

4. **Ejecutar activación**:
   ```powershell
   npm run activate:orchestrator
   ```

### Opción 2: Usar el Script PowerShell

Si Node.js está instalado pero no en PATH:

```powershell
.\activar-orchestrator.ps1
```

Este script buscará Node.js automáticamente.

### Opción 3: Activar Manualmente vía API

Si tienes el servidor Next.js corriendo:

1. **Iniciar servidor** (en otra terminal):
   ```powershell
   npm run dev
   ```

2. **Activar orquestador vía API**:
   ```powershell
   # Ver estado
   Invoke-WebRequest -Uri "http://localhost:3000/api/agentic/activate" -Method GET
   
   # Activar
   Invoke-WebRequest -Uri "http://localhost:3000/api/agentic/activate" -Method POST
   ```

   O desde el navegador:
   ```
   http://localhost:3000/api/agentic/activate
   ```

### Opción 4: Usar VSCode/Cursor Terminal Integrado

1. Abrir terminal integrado en VSCode/Cursor
2. El terminal integrado suele tener Node.js en PATH
3. Ejecutar:
   ```bash
   npm run activate:orchestrator
   ```

## 📋 Qué Hace la Activación

El script activa:

1. **Orquestador n8n (El Capataz)**
   - Triggers de WhatsApp
   - Triggers de pagos
   - Triggers de cron (reportes semanales)

2. **Orquestador Central de Agentes**
   - Coordinación de tareas
   - Ordenamiento por dependencias

3. **Sistema Agéntico Always-On**
   - WhatsApp Operator
   - Compliance Agent
   - Marketing Agent
   - Treasurer Agent
   - Context Engine

## 🔍 Verificar que Funciona

Después de activar, verificar:

1. **Estado del sistema**:
   ```powershell
   # Si el servidor está corriendo
   Invoke-WebRequest -Uri "http://localhost:3000/api/agentic/activate" -Method GET
   ```

2. **Logs en Supabase**:
   - Ir a Supabase Dashboard
   - Tabla: `agent_logs`
   - Buscar eventos tipo: `agentic_activation`

3. **Dashboard**:
   ```
   http://localhost:3000/dashboard
   ```

## 🛠️ Solución Rápida

Si necesitas activar AHORA sin instalar Node.js:

1. **Usar el endpoint API directamente** (requiere servidor corriendo):
   ```powershell
   # En PowerShell
   $response = Invoke-RestMethod -Uri "http://localhost:3000/api/agentic/activate" -Method POST
   $response | ConvertTo-Json
   ```

2. **O desde el navegador**:
   - Abrir: `http://localhost:3000/api/agentic/activate`
   - Ver el estado JSON

## 📝 Notas Importantes

- **Node.js es requerido** para ejecutar scripts TypeScript
- **El servidor Next.js debe estar corriendo** para usar la API
- **Las variables de entorno** deben estar configuradas en `.env.local`
- **Supabase debe estar accesible** para que la activación funcione completamente

## ✅ Checklist Pre-Activación

- [ ] Node.js instalado y en PATH
- [ ] Variables de entorno configuradas (.env.local)
- [ ] Supabase accesible
- [ ] Servidor Next.js corriendo (si usas API)

---

**Si necesitas ayuda adicional**, revisa:
- `ACTIVAR_ORQUESTADOR.md` - Documentación completa
- `SOLUCION_ERROR_CONEXION.md` - Solución de problemas de conexión












