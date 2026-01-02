# 🔍 ANÁLISIS COMPLETO DE TUS WORKFLOWS EN N8N

**Fecha:** 30 de Diciembre, 2025  
**Workflows detectados:** 2  
**Workflows faltantes:** 6

---

## ✅ WORKFLOWS QUE YA TIENES

### 1. **Generador de flujo de trabajo de IA** 
   - **Detectado como:** Cursor Code Supervisor
   - **Estado:** ✅ Identificado
   - **Propósito:** Supervisa código desde Cursor usando agentes MAS

### 2. **Procesador de mensajes de WhatsApp - ROGERS IA**
   - **Detectado como:** WhatsApp Message Processor  
   - **Estado:** ✅ Identificado
   - **Propósito:** Procesa mensajes de WhatsApp y responde usando RAG

---

## ❌ WORKFLOWS FALTANTES (PRIORIDAD ALTA)

### 1. **Payment Link Generator** 🔴 HIGH PRIORITY
   - **Descripción:** Genera links de pago cuando se detecta intención (>70% scoring)
   - **Triggers:** Webhook
   - **Archivo:** `docs/n8n-workflows/payment-link-generator-workflow.json`
   - **Acción:** Crear nuevo workflow

### 2. **Kill Criteria Validator** 🟡 MEDIUM PRIORITY
   - **Descripción:** Valida Kill Criteria y descarta leads muertos
   - **Triggers:** Cron (diario a medianoche)
   - **Schedule:** `0 0 * * *`
   - **Archivo:** `docs/n8n-workflows/kill-criteria-validator-workflow.json`
   - **Acción:** Crear nuevo workflow

### 3. **DFE Compliance Monitor** 🟡 MEDIUM PRIORITY
   - **Descripción:** Monitorea Domicilio Fiscal Electrónico y envía alertas
   - **Triggers:** Cron (semanal, Lunes 10 AM)
   - **Schedule:** `0 10 * * 1`
   - **Archivo:** `docs/n8n-workflows/dfe-compliance-monitor-workflow.json`
   - **Acción:** Crear nuevo workflow

### 4. **Weekly ROI Report** 🟡 MEDIUM PRIORITY
   - **Descripción:** Genera y envía reporte de ROI semanal
   - **Triggers:** Cron (Lunes 9 AM)
   - **Schedule:** `0 9 * * 1`
   - **Archivo:** `docs/n8n-workflows/weekly-roi-report-workflow.json`
   - **Acción:** Crear nuevo workflow

### 5. **Onboarding Automation** 🟢 LOW PRIORITY
   - **Descripción:** Automatiza onboarding de nuevos usuarios (TTFV < 3 min)
   - **Triggers:** Webhook
   - **Archivo:** `docs/n8n-workflows/onboarding-automation-workflow.json`
   - **Acción:** Crear nuevo workflow

### 6. **Focus Sprint Manager** 🟢 LOW PRIORITY
   - **Descripción:** Gestiona Focus Sprints (50 min trabajo, 10 min descanso)
   - **Triggers:** Webhook, Cron
   - **Archivo:** `docs/n8n-workflows/focus-sprint-manager-workflow.json`
   - **Acción:** Crear nuevo workflow

### 7. **Google Calendar Scheduler** 🔵 NEW
   - **Descripción:** Agenda turnos automáticamente en Google Calendar
   - **Triggers:** Webhook (`/webhook/google-calendar-scheduler`)
   - **Archivo:** `docs/n8n-workflows/google-calendar-scheduler.json`
   - **Acción:** **LISTO PARA IMPORTAR** (Configurado con Supabase)

### 8. **Google Sheets ROI Sync** 🔵 NEW
   - **Descripción:** Sincroniza ventas en tiempo real con Google Sheets
   - **Triggers:** Webhook (`/webhook/google-sheets-roi-sync`)
   - **Archivo:** `docs/n8n-workflows/google-sheets-roi-sync.json`
   - **Acción:** **LISTO PARA IMPORTAR** (Configurado con Supabase)

---

## ⚠️ NODOS QUE PODRÍAN FALTAR EN TUS WORKFLOWS EXISTENTES

### 📋 **Procesador de mensajes de WhatsApp - ROGERS IA**

#### 1. **RAG - Consultar Contexto** 🔴 CRÍTICO
   - **Tipo:** HTTP Request
   - **Propósito:** Consulta `knowledge_base` en Supabase para obtener contexto del negocio y personalizar respuestas
   - **Dónde agregar:** Después del nodo "Buscar Cliente en Supabase", antes de "Generar Respuesta"
   - **Configuración:**
     ```json
     {
       "url": "{{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/knowledge_base",
       "method": "GET",
       "headers": {
         "apikey": "{{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}",
         "Authorization": "Bearer {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}"
       },
       "query": {
         "user_id": "eq.{{ $('Buscar Cliente en Supabase').item.json[0]?.user_id }}",
         "activo": "eq.true",
         "select": "id,contenido,metadata,tipo",
         "limit": "5"
       }
     }
     ```
   - **Conexión:** Conectar salida a "Generar Respuesta (OpenAI)" para incluir contexto en el prompt

#### 2. **Registrar en agent_logs** 🔴 CRÍTICO
   - **Tipo:** HTTP Request
   - **Propósito:** Registra mensaje y respuesta en Supabase para auditoría y análisis
   - **Dónde agregar:** Después de "Enviar por WhatsApp"
   - **Configuración:**
     ```json
     {
       "url": "{{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/agent_logs",
       "method": "POST",
       "headers": {
         "apikey": "{{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}",
         "Authorization": "Bearer {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}",
         "Content-Type": "application/json",
         "Prefer": "return=representation"
       },
       "body": {
         "user_id": "{{ $('Buscar Cliente en Supabase').item.json[0]?.user_id }}",
         "client_id": "{{ $('Buscar Cliente en Supabase').item.json[0]?.id }}",
         "conversacion_id": "{{ $json.messageId }}",
         "tipo_evento": "mensaje",
         "mensaje_usuario": "{{ $json.message }}",
         "respuesta_agente": "{{ $('Generar Respuesta (OpenAI)').item.json.response }}",
         "metadata": {
           "contextUsed": "{{ JSON.stringify($('RAG - Consultar Contexto').item.json) }}",
           "requiresHandoff": "{{ $('Detectar Handoff').item.json.requiresHandoff }}"
         }
       }
     }
     ```

#### 3. **Si Scoring > 70%** 🟡 IMPORTANTE
   - **Tipo:** IF
   - **Propósito:** Verifica si el cliente tiene scoring alto para generar link de pago automáticamente
   - **Dónde agregar:** Después de "Enviar por WhatsApp", antes del nodo final
   - **Condición:**
     ```json
     {
       "leftValue": "{{ $('Buscar Cliente en Supabase').item.json[0]?.score_calificacion || 0 }}",
       "operation": "larger",
       "rightValue": 70
     }
     ```
   - **Conexión:** Si TRUE → conectar a "Generar Link de Pago", si FALSE → conectar a nodo final

#### 4. **Generar Link de Pago** 🟡 IMPORTANTE
   - **Tipo:** HTTP Request
   - **Propósito:** Genera link de pago con Mercado Pago cuando scoring > 70%
   - **Dónde agregar:** En la rama TRUE de "Si Scoring > 70%"
   - **Configuración:**
     ```json
     {
       "url": "{{ $env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000' }}/api/mercadopago/create-payment",
       "method": "POST",
       "headers": {
         "Content-Type": "application/json"
       },
       "body": {
         "userId": "{{ $('Buscar Cliente en Supabase').item.json[0]?.user_id }}",
         "clientId": "{{ $('Buscar Cliente en Supabase').item.json[0]?.id }}",
         "monto": 10000,
         "descripcion": "Pago ROGERS IA"
       }
     }
     ```

#### 5. **Enviar Link por WhatsApp** 🟡 IMPORTANTE
   - **Tipo:** HTTP Request
   - **Propósito:** Envía el link de pago automáticamente por WhatsApp
   - **Dónde agregar:** Después de "Generar Link de Pago"
   - **Configuración:**
     ```json
     {
       "url": "https://graph.facebook.com/v18.0/{{ $env.WHATSAPP_PHONE_NUMBER_ID }}/messages",
       "method": "POST",
       "headers": {
         "Authorization": "Bearer {{ $env.WHATSAPP_ACCESS_TOKEN }}",
         "Content-Type": "application/json"
       },
       "body": {
         "messaging_product": "whatsapp",
         "to": "{{ $json.from }}",
         "type": "text",
         "text": {
           "body": "🎉 ¡Perfecto! Acá está tu link de pago: {{ $('Generar Link de Pago').item.json.paymentLink || $('Generar Link de Pago').item.json.link }}"
         }
       }
     }
     ```

---

### 📋 **Generador de flujo de trabajo de IA** (Cursor Code Supervisor)

#### 1. **RAG - Consultar Reglas** 🔴 CRÍTICO
   - **Tipo:** HTTP Request
   - **Propósito:** Consulta reglas de FOCO+ desde Supabase `knowledge_base`
   - **Dónde agregar:** Después del webhook, antes del AI Supervisor
   - **Configuración:**
     ```json
     {
       "url": "{{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/knowledge_base",
       "method": "GET",
       "query": {
         "tipo": "eq.politica",
         "select": "contenido,metadata,tipo"
       }
     }
     ```

#### 2. **Validador - Comisión Mercado Pago** 🔴 CRÍTICO
   - **Tipo:** Code
   - **Propósito:** Valida que se reste comisión de Mercado Pago (3.5%)
   - **Dónde agregar:** Después del webhook, en paralelo con otros validadores
   - **Código:**
     ```javascript
     const code = $json.body?.code || '';
     const hasPayment = code.includes('mercadopago') || code.includes('payment') || code.includes('pago');
     const hasCommission = /\*?\s*0?\.?035|3\.5\s*\/\s*100|comision.*3\.5/i.test(code);

     const issue = hasPayment && !hasCommission ? 'Cálculo sin restar comisión Mercado Pago (3.5%)' : null;

     return {
       json: {
         hasPayment,
         hasCommission,
         issue,
         approved: !issue
       }
     };
     ```

---

## 📊 RESUMEN EJECUTIVO

### ✅ **Completado:**
- ✅ Cursor Code Supervisor (identificado)
- ✅ WhatsApp Message Processor (identificado)

### 🔴 **Pendiente - Alta Prioridad:**
- ❌ Payment Link Generator
- ⚠️ Nodos faltantes en WhatsApp Processor (5 nodos críticos)
- ⚠️ Nodos faltantes en Cursor Supervisor (2 nodos críticos)

### 🟡 **Pendiente - Media Prioridad:**
- ❌ Kill Criteria Validator
- ❌ DFE Compliance Monitor
- ❌ Weekly ROI Report

### 🟢 **Pendiente - Baja Prioridad:**
- ❌ Onboarding Automation
- ❌ Focus Sprint Manager

---

## 🎯 PRÓXIMOS PASOS RECOMENDADOS

1. **INMEDIATO:** Agregar los 5 nodos faltantes al workflow de WhatsApp
2. **INMEDIATO:** Agregar los 2 nodos faltantes al workflow de Cursor Supervisor
3. **ALTA PRIORIDAD:** Crear workflow "Payment Link Generator"
4. **MEDIA PRIORIDAD:** Crear workflows de monitoreo (Kill Criteria, DFE, ROI)
5. **BAJA PRIORIDAD:** Crear workflows de automatización (Onboarding, Focus Sprint)

---

## 📄 ARCHIVOS GENERADOS

- ✅ `LO_QUE_FALTA_N8N.json` - Análisis completo en JSON
- ✅ `n8n-workflows-analysis-detailed.json` - Análisis detallado
- ✅ `ANALISIS_WORKFLOWS_N8N.md` - Este documento

---

**¿Necesitas ayuda para agregar los nodos faltantes o crear los workflows nuevos?**  
Indica qué workflow o nodo quieres configurar y te paso la configuración exacta paso a paso.
