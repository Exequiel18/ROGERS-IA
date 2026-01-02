# 🧱 PLAN LADRILLO 2 - El Cerebro de Datos
## Senior AI Transformation Partner - Configuración del Cerebro

> **"Sin este ladrillo, la IA sería como un MBA de Harvard con los ojos vendados. Ahora le estás dando los archivos y los criterios de decisión."**

---

## 📋 ANÁLISIS DE ESTADO ACTUAL

### ✅ Ya Existe (Verificado)

1. **Esquema SQL Base** (`supabase/migrations/001_initial_schema.sql`)
   - ✅ Extensión `vector` activada
   - ✅ Tabla `clients` con campos básicos
   - ✅ Tabla `knowledge_base` con `embedding vector(1536)`
   - ✅ Tabla `agent_logs` con campos básicos
   - ✅ RLS configurado

2. **Servicio de Scoring** (`src/lib/services/scoring.ts`)
   - ✅ Fórmula correcta: Dolor 35% + Pago 35% + Facilidad 25% - Riesgo 15%
   - ✅ Funciones completas
   - ✅ ~336 líneas (✅ Cumple BMAD < 500)

3. **Context Engine** (`src/lib/ai/context-engine.ts`)
   - ✅ Motor RAG completo
   - ✅ Integración con embeddings y vector-search
   - ✅ ~176 líneas (✅ Cumple BMAD < 500)

4. **Clientes Supabase** (`src/lib/supabase/client.ts` y `server.ts`)
   - ✅ Cliente navegador configurado
   - ✅ Cliente servidor configurado
   - ✅ RLS respetado

### ⚠️ Necesita Completar

1. **Esquema SQL - Campos Faltantes**:
   - ❌ Campo `tiene_intencion_compra` (boolean) en `agent_logs`
   - ❌ Campo `metadata_fiscal` (JSONB) en `clients`
   - ❌ Función RPC `match_knowledge_base` para búsqueda vectorial

2. **Verificación de Integración**:
   - Verificar que el Context Engine recupere los 5 fragmentos más relevantes
   - Validar que el Scoring se integre correctamente con la base de datos

---

## 📁 PLAN DE ARCHIVOS

### 1. Esquema SQL Mejorado
**Archivo**: `supabase/migrations/002_ladrillo_2_mejoras.sql`

**Contenido**:
- Agregar campo `tiene_intencion_compra` a `agent_logs`
- Agregar campo `metadata_fiscal` a `clients`
- Crear función RPC `match_knowledge_base` para búsqueda vectorial
- Índices adicionales para optimización

**Líneas estimadas**: ~150 líneas ✅

---

### 2. Servicio de Scoring (Ya Existe - Verificar)
**Archivo**: `src/lib/services/scoring.ts`

**Estado**: ✅ Completo
- Fórmula correcta implementada
- Funciones de evaluación y cálculo
- Integración con base de datos

**Acción**: Solo verificación, no requiere cambios

---

### 3. Context Engine (Ya Existe - Verificar)
**Archivo**: `src/lib/ai/context-engine.ts`

**Estado**: ✅ Completo
- Motor RAG implementado
- Recupera 5 fragmentos más relevantes (configurable)
- Integración con OpenAI embeddings
- Integración con Supabase vector search

**Acción**: Solo verificación, no requiere cambios

---

### 4. Clientes Supabase (Ya Existen - Verificar)
**Archivos**: 
- `src/lib/supabase/client.ts` (navegador)
- `src/lib/supabase/server.ts` (servidor)

**Estado**: ✅ Completos
- RLS respetado
- Ley 25.326 considerada (RLS)
- Configuración correcta

**Acción**: Solo verificación, no requiere cambios

---

## 🎯 TAREAS ESPECÍFICAS

### Tarea 1: Completar Esquema SQL
- [ ] Crear migración `002_ladrillo_2_mejoras.sql`
- [ ] Agregar `tiene_intencion_compra BOOLEAN` a `agent_logs`
- [ ] Agregar `metadata_fiscal JSONB` a `clients`
- [ ] Crear función RPC `match_knowledge_base`
- [ ] Agregar índices para optimización

### Tarea 2: Verificar Servicio de Scoring
- [ ] Verificar que los pesos sean correctos (35%, 35%, 25%, -15%)
- [ ] Verificar integración con base de datos
- [ ] Validar que actualice `score_calificacion` en `clients`

### Tarea 3: Verificar Context Engine
- [ ] Verificar que recupere 5 fragmentos (configurable)
- [ ] Validar integración con OpenAI embeddings
- [ ] Validar integración con Supabase vector search
- [ ] Verificar que use la función RPC `match_knowledge_base`

### Tarea 4: Verificar Clientes Supabase
- [ ] Verificar RLS activado
- [ ] Validar configuración de cookies (servidor)
- [ ] Verificar manejo de errores

---

## 📊 CUMPLIMIENTO BMAD

| Archivo | Líneas Actuales | Estado BMAD | Acción |
|---------|----------------|-------------|--------|
| `scoring.ts` | ~336 | ✅ | Verificar |
| `context-engine.ts` | ~176 | ✅ | Verificar |
| `client.ts` | ~23 | ✅ | Verificar |
| `server.ts` | ~41 | ✅ | Verificar |
| `002_ladrillo_2_mejoras.sql` | ~150 (estimado) | ✅ | Crear |

**Todos los archivos cumplen con el límite de 500 líneas** ✅

---

## 🔄 FLUJO DE DATOS COMPLETO

```
Usuario pregunta
    ↓
[1] Context Engine → Obtiene query
    ↓
[2] Embeddings → Genera vector (1536 dims)
    ↓
[3] Vector Search → Busca en knowledge_base (RPC match_knowledge_base)
    ↓
[4] Context Engine → Filtra top 5 fragmentos (score ≥ 0.7)
    ↓
[5] Prompt Builder → Construye prompt con contexto
    ↓
[6] Agent Response → Genera respuesta con contexto real
    ↓
[7] Agent Logs → Registra con tiene_intencion_compra
    ↓
[8] Scoring → Calcula score del cliente
    ↓
[9] Clients → Actualiza score_calificacion y metadata_fiscal
```

---

## ✅ CHECKLIST DE VALIDACIÓN

### Esquema SQL
- [ ] Extensión `vector` activada
- [ ] Campo `tiene_intencion_compra` en `agent_logs`
- [ ] Campo `metadata_fiscal` en `clients`
- [ ] Función RPC `match_knowledge_base` creada
- [ ] Índices vectoriales optimizados
- [ ] RLS activado en todas las tablas

### Servicio de Scoring
- [ ] Pesos correctos (35%, 35%, 25%, -15%)
- [ ] Fórmula implementada correctamente
- [ ] Integración con base de datos funcionando
- [ ] Actualización de `score_calificacion` funcionando

### Context Engine
- [ ] Recupera 5 fragmentos más relevantes
- [ ] Integración con OpenAI embeddings funcionando
- [ ] Integración con Supabase vector search funcionando
- [ ] Usa función RPC `match_knowledge_base`

### Clientes Supabase
- [ ] RLS respetado
- [ ] Configuración correcta (navegador y servidor)
- [ ] Manejo de errores adecuado

---

## 🚀 PRÓXIMOS PASOS

1. **Aprobar este plan**
2. **Crear migración SQL** con campos faltantes y función RPC
3. **Verificar servicios existentes** (scoring, context-engine, clients)
4. **Validar integración completa**
5. **Documentar resultados**

---

**Generado por**: Senior AI Transformation Partner (AITP)  
**Método**: BMAD (Best-practice Modular App Development)  
**Fecha**: 2024  
**Estado**: ⏳ PLAN PRESENTADO - ESPERANDO APROBACIÓN

---

## ❓ ¿APROBÁS ESTE PLAN?

Si aprobás, procedo a:
1. Crear la migración SQL con los campos faltantes y función RPC
2. Verificar que todos los servicios estén correctamente integrados
3. Validar el flujo completo de datos

**¿Procedo con la implementación?** 🚀













