# 🧱 PLAN LADRILLO 3 - El Operador Agéntico
## Senior AI Transformation Partner - Fuerza Laboral Agéntica

> **"Este ladrillo es como instalar el sistema eléctrico y el ascensor del edificio. El cerebro ya tiene la información, pero ahora tiene los cables (APIs) para encender las luces y mover a la gente (clientes) hacia el cierre de la venta."**

---

## 📋 ANÁLISIS DE ESTADO ACTUAL

### ✅ Ya Existe (Verificado)

1. **Webhook WhatsApp** (`src/app/api/webhooks/whatsapp/route.ts`)
   - ✅ Estructura básica implementada
   - ✅ Extracción de mensajes
   - ✅ Integración con Context Engine
   - ⚠️ Falta: Validación de token de Meta
   - ⚠️ Falta: Mapeo completo de WhatsApp a clientId

2. **Orchestrator** (`src/lib/agents/orchestrator.ts`)
   - ✅ Sistema de tareas implementado
   - ✅ Ordenamiento por dependencias
   - ⚠️ Falta: Gestor de estados para intención de compra
   - ⚠️ Falta: Detección automática de scoring > 70%

3. **n8n Integration** (`src/lib/integrations/n8n/orchestrator.ts`)
   - ✅ Triggers básicos configurados
   - ✅ Sistema de orquestación
   - ⚠️ Falta: Configuración de workflows proactivos (nurturing, kill criteria)
   - ⚠️ Falta: Archivo de configuración estructurado

4. **WhatsApp Operator** (`src/lib/agents/actions/whatsapp-operator.ts`)
   - ✅ Procesamiento de mensajes con RAG
   - ✅ Detección de handoff
   - ✅ Integración con Context Engine

5. **Treasurer Actions** (`src/lib/agents/actions/treasurer-actions.ts`)
   - ✅ Detección de intención de pago
   - ✅ Generación de links Mercado Pago

### ⚠️ Necesita Completar

1. **Validación de Token Meta** en webhook
2. **Gestor de Estados** para intención de compra y handoff
3. **Configuración n8n** estructurada para workflows proactivos
4. **Anonimización de Datos** según Ley 25.326

---

## 📁 PLAN DE ARCHIVOS

### 1. Webhook WhatsApp Mejorado
**Archivo**: `src/app/api/webhooks/whatsapp/route.ts`

**Mejoras a Implementar**:
- ✅ Validación de token de Meta (`x-hub-signature-256`)
- ✅ Mapeo completo de WhatsApp a clientId
- ✅ Anonimización de datos antes de enviar al LLM
- ✅ Integración mejorada con Context Engine

**Líneas estimadas**: ~200 líneas (actual: ~132) ✅

---

### 2. Gestor de Estados Agéntico
**Archivo**: `src/lib/agents/state-manager.ts` (NUEVO)

**Funcionalidades**:
- Detectar intención de compra (scoring > 70%)
- Invocar automáticamente Agente de Cobros (Mercado Pago)
- Detectar frustración o necesidad de humano
- Ejecutar handoff humano enviando alerta al WhatsApp del dueño

**Líneas estimadas**: ~250 líneas ✅

---

### 3. Configuración n8n Estructurada
**Archivo**: `src/lib/integrations/n8n/config.ts` (NUEVO)

**Funcionalidades**:
- Metadatos para workflow de Nurturing (24h sin respuesta + scoring alto)
- Metadatos para workflow de Kill Criteria (validación diaria de ROI)
- Estructura de triggers proactivos
- Configuración de schedules

**Líneas estimadas**: ~200 líneas ✅

---

### 4. Utilidad de Anonimización
**Archivo**: `src/lib/utils/data-anonymization.ts` (NUEVO)

**Funcionalidades**:
- Anonimizar datos sensibles según Ley 25.326
- Reemplazar números de teléfono, emails, CUITs
- Mantener estructura para análisis
- Logs anonimizados en `agent_logs`

**Líneas estimadas**: ~150 líneas ✅

---

### 5. Mejoras al Orchestrator
**Archivo**: `src/lib/agents/orchestrator.ts`

**Mejoras**:
- Integrar gestor de estados
- Detección automática de scoring > 70%
- Invocación automática de Agente de Cobros

**Líneas estimadas**: ~280 líneas (actual: ~255) ✅

---

## 🔄 MAPA DE INTEGRACIÓN DE APIs

```
┌─────────────────────────────────────────────────────────────┐
│                    WHATSAPP BUSINESS API                     │
│                  (Meta Tech Provider)                       │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ Webhook POST
                        │ (x-hub-signature-256)
                        ▼
┌─────────────────────────────────────────────────────────────┐
│         /api/webhooks/whatsapp/route.ts                      │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ 1. Validar Token Meta                                │   │
│  │ 2. Extraer mensaje y remitente                       │   │
│  │ 3. Anonimizar datos sensibles (Ley 25.326)           │   │
│  │ 4. Mapear WhatsApp → clientId                        │   │
│  └──────────────────────────────────────────────────────┘   │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│              Context Engine (RAG)                            │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ • Obtener contexto relevante (5 fragmentos)          │   │
│  │ • Construir prompt con datos del negocio             │   │
│  │ • Generar respuesta contextualizada                   │   │
│  └──────────────────────────────────────────────────────┘   │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│           State Manager (Gestor de Estados)                 │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ • Analizar respuesta del agente                      │   │
│  │ • Calcular scoring del cliente                       │   │
│  │ • Detectar intención de compra (score > 70%)         │   │
│  │ • Detectar frustración/necesidad de humano           │   │
│  └──────────────────────────────────────────────────────┘   │
└───────────┬───────────────────────────────┬─────────────────┘
            │                               │
            │ Scoring > 70%                 │ Frustración/Handoff
            │ + Intención de Compra         │
            ▼                               ▼
┌───────────────────────────┐   ┌───────────────────────────┐
│   Agente de Cobros        │   │   Handoff Humano          │
│   (Mercado Pago)          │   │   (Alerta al Dueño)        │
│                           │   │                           │
│ • Generar link de pago    │   │ • Enviar alerta WhatsApp  │
│ • Enviar por WhatsApp     │   │ • Pausar agente IA        │
│ • Registrar en valor_     │   │ • Registrar en logs       │
│   tracking                │   │                           │
└───────────────────────────┘   └───────────────────────────┘
            │                               │
            └───────────────┬───────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    agent_logs                                │
│  • Mensaje anonimizado                                      │
│  • Respuesta del agente                                     │
│  • tiene_intencion_compra (boolean)                         │
│  • Timestamp para auditoría ética                           │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    n8n (El Capataz)                        │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Workflow 1: Nurturing                                 │   │
│  │ • Trigger: 24h sin respuesta + scoring alto          │   │
│  │ • Acción: Enviar mensaje de seguimiento              │   │
│  │                                                       │   │
│  │ Workflow 2: Kill Criteria                            │   │
│  │ • Trigger: Cron diario (medianoche)                  │   │
│  │ • Acción: Validar ROI proyectado                     │   │
│  │ • Acción: Descartar leads muertos                    │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 TAREAS ESPECÍFICAS

### Tarea 1: Mejorar Webhook WhatsApp
- [ ] Implementar validación de token Meta (`x-hub-signature-256`)
- [ ] Completar mapeo de WhatsApp → clientId
- [ ] Integrar anonimización de datos
- [ ] Mejorar manejo de errores

### Tarea 2: Crear Gestor de Estados
- [ ] Detectar intención de compra (scoring > 70%)
- [ ] Invocar automáticamente Agente de Cobros
- [ ] Detectar frustración/necesidad de humano
- [ ] Ejecutar handoff humano con alerta

### Tarea 3: Configuración n8n
- [ ] Crear estructura de metadatos para workflows
- [ ] Configurar workflow de Nurturing (24h + scoring alto)
- [ ] Configurar workflow de Kill Criteria (validación diaria ROI)
- [ ] Documentar estructura de triggers

### Tarea 4: Anonimización de Datos
- [ ] Implementar anonimización según Ley 25.326
- [ ] Reemplazar datos sensibles (teléfonos, emails, CUITs)
- [ ] Mantener estructura para análisis
- [ ] Integrar en logs de agent_logs

---

## 🔐 SEGURIDAD Y PRIVACIDAD (Ley 25.326)

### Datos a Anonimizar

1. **Números de Teléfono**: `+5491123456789` → `+54911****6789`
2. **Emails**: `cliente@email.com` → `cl****@email.com`
3. **CUIT/CUIL**: `20-12345678-9` → `20-****5678-9`
4. **Nombres Completos**: `Juan Pérez` → `J*** P***`

### Implementación

- Anonimizar **antes** de enviar al LLM
- Mantener datos originales en base de datos (con RLS)
- Logs anonimizados en `agent_logs`
- Cumplir con derecho de acceso, rectificación y supresión

---

## 📊 CUMPLIMIENTO BMAD

| Archivo | Líneas Actuales | Líneas Estimadas | Estado BMAD | Acción |
|---------|----------------|------------------|-------------|--------|
| `whatsapp/route.ts` | ~132 | ~200 | ✅ | Mejorar |
| `orchestrator.ts` | ~255 | ~280 | ✅ | Mejorar |
| `state-manager.ts` | 0 | ~250 | ✅ | Crear |
| `n8n/config.ts` | 0 | ~200 | ✅ | Crear |
| `data-anonymization.ts` | 0 | ~150 | ✅ | Crear |

**Todos los archivos cumplen con el límite de 500 líneas** ✅

---

## 🔄 FLUJO COMPLETO DE OPERACIÓN

```
1. Cliente envía mensaje por WhatsApp
   ↓
2. Webhook recibe y valida token Meta
   ↓
3. Extrae mensaje y anonimiza datos sensibles
   ↓
4. Mapea WhatsApp → clientId
   ↓
5. Context Engine obtiene contexto RAG (5 fragmentos)
   ↓
6. Genera respuesta contextualizada
   ↓
7. State Manager analiza respuesta:
   ├─ Scoring > 70% + Intención → Invoca Agente de Cobros
   └─ Frustración/Handoff → Envía alerta al dueño
   ↓
8. Registra en agent_logs (datos anonimizados)
   ↓
9. n8n evalúa triggers:
   ├─ 24h sin respuesta + scoring alto → Nurturing
   └─ Cron diario → Kill Criteria (validar ROI)
```

---

## ✅ CHECKLIST DE VALIDACIÓN

### Webhook WhatsApp
- [ ] Validación de token Meta implementada
- [ ] Mapeo completo de WhatsApp → clientId
- [ ] Anonimización de datos funcionando
- [ ] Integración con Context Engine verificada

### Gestor de Estados
- [ ] Detección de intención de compra (scoring > 70%)
- [ ] Invocación automática de Agente de Cobros
- [ ] Detección de frustración/necesidad de humano
- [ ] Handoff humano con alerta funcionando

### Configuración n8n
- [ ] Estructura de metadatos creada
- [ ] Workflow de Nurturing configurado
- [ ] Workflow de Kill Criteria configurado
- [ ] Triggers proactivos funcionando

### Anonimización
- [ ] Anonimización según Ley 25.326 implementada
- [ ] Datos sensibles reemplazados correctamente
- [ ] Logs anonimizados en agent_logs
- [ ] Estructura mantenida para análisis

---

## 🚀 PRÓXIMOS PASOS

1. **Aprobar este plan**
2. **Crear archivos nuevos** (state-manager, n8n/config, data-anonymization)
3. **Mejorar archivos existentes** (webhook, orchestrator)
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
1. Crear el gestor de estados para intención de compra y handoff
2. Mejorar el webhook con validación de token Meta y anonimización
3. Crear la configuración estructurada de n8n para workflows proactivos
4. Implementar anonimización de datos según Ley 25.326

**¿Procedo con la implementación?** 🚀













