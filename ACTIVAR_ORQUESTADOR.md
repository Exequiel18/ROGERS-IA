# 🚀 ACTIVAR ORQUESTADOR - ROGERS IA

## ✅ Solución Implementada

He creado un script completo para activar el orquestador y todos sus componentes.

## 🎯 Comando de Activación

```bash
npm run activate:orchestrator
```

O directamente:

```bash
tsx scripts/activate-orchestrator.ts
```

## 📋 Qué Activa el Script

El script activa los siguientes componentes:

### 1. **Orquestador n8n (El Capataz)** ✅
- Conecta triggers externos con agentes
- Triggers configurados:
  - WhatsApp Message → Procesa con RAG y responde
  - Payment Intent (>70% scoring) → Genera link automáticamente
  - Cron Weekly Report → Reporte de ROI semanal
  - Kill Criteria Daily → Valida y descarta leads muertos
  - DFE Weekly Check → Monitorea DFE y envía alertas

### 2. **Orquestador Central de Agentes** ✅
- Coordina ejecución de tareas de múltiples agentes
- Ordena tareas por dependencias
- Genera reportes de ejecución

### 3. **Sistema Agéntico Always-On** ✅
- Activa todos los agentes en modo proactivo:
  - WhatsApp Operator
  - Compliance Agent
  - Marketing Agent
  - Treasurer Agent
  - Context Engine

## 🔧 Verificación de Estado

### Opción 1: Script de Activación
```bash
npm run activate:orchestrator
```

### Opción 2: Endpoint API
```bash
# Verificar estado
GET http://localhost:3000/api/agentic/activate

# Activar sistema
POST http://localhost:3000/api/agentic/activate
```

### Opción 3: Verificar Manualmente
1. **Orquestador n8n**: Verifica triggers registrados
2. **Orquestador Central**: Verifica estado de cola de tareas
3. **Sistema Agéntico**: Verifica estado de todos los agentes

## 📊 Output Esperado

Cuando el orquestador se active correctamente, verás:

```
🚀 ACTIVACIÓN DEL ORQUESTADOR - ROGERS IA

============================================================

1. Activando Orquestador n8n (El Capataz)...
   ✅ Orquestador n8n ACTIVADO
   📋 Triggers registrados: 5
      1. whatsapp - Procesar mensaje WhatsApp y responder usando RAG
      2. cron - Generar y enviar reporte de ROI semanal
      3. payment - Generar link de pago cuando se detecta intención (>70% scoring)
      ...

2. Activando Orquestador Central de Agentes...
   ✅ Orquestador Central ACTIVADO
   📊 Estado:
      - Tareas en cola: 0
      - Tareas ejecutadas: 0
      - Estado: idle

3. Verificando conexión a Supabase...
   ✅ Supabase conectado correctamente

4. Activando Sistema Agéntico (Always-On)...
   ✅ Sistema Agéntico ACTIVADO
   📊 Estado de componentes:
      - Orquestador: active
      - WhatsApp Operator: active
      - Compliance Agent: active
      - Marketing Agent: active
      - Treasurer Agent: active
      - Context Engine: active
      - Knowledge Base: X items

============================================================
✅ ORQUESTADOR ACTIVADO EXITOSAMENTE

🎯 Componentes activos:
   ✅ Orquestador n8n (El Capataz)
   ✅ Orquestador Central de Agentes
   ✅ Sistema Agéntico Always-On
   ✅ Context Engine conectado

🚀 El sistema está listo para operar en modo Always-On
```

## ⚠️ Solución de Problemas

### Error: "No hay triggers registrados"
**Solución**: 
- Verificar que n8n esté configurado (opcional)
- El orquestador funciona sin n8n, pero algunos triggers no estarán disponibles

### Error: "Error activando orquestador n8n"
**Solución**:
1. Verificar variables de entorno:
   ```env
   N8N_API_URL=http://localhost:5678
   N8N_API_KEY=tu_api_key
   ```
2. Ejecutar diagnóstico:
   ```bash
   npm run diagnose:connection
   ```

### Error: "Error activando orquestador central"
**Solución**:
- Verificar que las dependencias estén instaladas:
  ```bash
  npm install
  ```

### Error: "Supabase no conectado"
**Solución**:
1. Verificar variables de entorno en `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=tu_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_key
   ```
2. Ejecutar diagnóstico:
   ```bash
   npm run diagnose:connection
   ```

## 🔄 Flujo de Activación

```
1. Script ejecuta → Activa Orquestador n8n
   ↓
2. Activa Orquestador Central
   ↓
3. Verifica Supabase
   ↓
4. Activa Sistema Agéntico Completo
   ↓
5. Verifica conexiones opcionales (n8n)
   ↓
6. Muestra resumen y estado
```

## 📝 Archivos Creados

- `scripts/activate-orchestrator.ts` - Script de activación completo
- `package.json` - Agregado comando `activate:orchestrator`

## 🎯 Próximos Pasos Después de Activar

1. **Verificar triggers en n8n** (si está configurado)
2. **Probar webhook de WhatsApp**:
   ```bash
   POST http://localhost:3000/api/webhooks/whatsapp
   ```
3. **Monitorear logs en Supabase**:
   - Tabla: `agent_logs`
   - Ver eventos de activación y ejecución
4. **Verificar dashboard**:
   ```
   http://localhost:3000/dashboard
   ```

## ✅ Verificación Final

Para verificar que todo está activo:

```bash
# 1. Verificar estado
npm run activate:orchestrator

# 2. Verificar conexiones
npm run diagnose:connection

# 3. Verificar orquestación total
npm run orquestacion:total
```

---

**Estado**: ✅ **Script de activación listo para usar**

**Comando**: `npm run activate:orchestrator`












