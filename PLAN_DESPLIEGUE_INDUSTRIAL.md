# 🏭 PLAN DE DESPLIEGUE INDUSTRIAL - ROGERS IA
## Solución de Grado Industrial para Mercado Argentino

> **"De lista de compras a llaves de la fábrica. Los agentes conocen el plano maestro."**

---

## 📋 PROTOCOLO DE EJECUCIÓN (BMAD ESTRICTO)

### Comando Plan ✅
**Estado**: Plan generado y listo para aprobación

### Comando Modularize ✅
- Todos los archivos < 500 líneas
- Fracturación automática si crece
- BMAD Enforcer valida en tiempo real

### Comando Context ✅
- Todos los agentes consultan knowledge_base
- RAG Engine centralizado
- Acceso total a reglas de negocio

---

## 🎯 CASOS DE USO 2026 - CUADRILLA AGÉNTICA

### 1. Agente de Cobros (Mercado Pago API) ✅

**Archivo Actual**: `src/lib/agents/actions/treasurer-actions.ts` (~225 líneas)

**Mejoras Requeridas**:
- ✅ Webhook completo de confirmación
- ✅ Manejo de Unidades de Valor vinculadas
- ✅ Envío automático por WhatsApp
- ✅ Tracking de estado de pago

**Archivos a Modificar**:
1. `src/lib/agents/actions/treasurer-actions.ts` - Mejorar webhook handling
2. `src/app/api/webhooks/mercadopago/route.ts` - Confirmación automática
3. `src/lib/services/payments.ts` - Vincular con Unidades de Valor

---

### 2. Agente Fiscal (Wizard AFIP/ARCA) ✅

**Archivo Actual**: `src/lib/agents/actions/compliance-actions.ts` (~190 líneas)

**Mejoras Requeridas**:
- ✅ Monitoreo proactivo DFE (RG 4280)
- ✅ Alertas automáticas por WhatsApp
- ✅ Guía paso a paso integrada
- ✅ Vende tranquilidad legal

**Archivos a Modificar**:
1. `src/lib/agents/actions/compliance-actions.ts` - Mejorar monitoreo
2. `src/lib/services/dfe-tranquility.ts` - Monitoreo proactivo
3. `src/lib/afip/dfe-active-monitor.ts` - Verificación automática

---

### 3. Agente de Marketing (Authority Hack) ✅

**Archivo Actual**: `src/lib/agents/marketing-hologram.ts` (~200 líneas)

**Mejoras Requeridas**:
- ✅ Captura noticias de tecnología
- ✅ Genera guiones para Shorts/Reels
- ✅ Convierte tráfico en Audiencia Propia
- ✅ Procesa comentarios "VALOR" automáticamente

**Archivos a Modificar**:
1. `src/lib/agents/marketing-hologram.ts` - Mejorar Authority Hack
2. `src/lib/services/content-system.ts` - Generación de contenido
3. `src/app/api/marketing/generate-content/route.ts` - API de contenido

---

## 🔄 ORQUESTACIÓN PROACTIVA (n8n & SUPABASE)

### 1. Cron-jobs n8n para Kill Criteria (24h) ⚠️

**Estado Actual**: Trigger configurado pero no ejecuta validación completa

**Mejoras Requeridas**:
- ✅ Ejecutar validación de Kill Criteria cada 24h
- ✅ Notificar al dueño si campaña no genera ROI
- ✅ Sugerir pivote automáticamente
- ✅ Descartar leads muertos

**Archivos a Modificar**:
1. `src/lib/n8n/kill-criteria.ts` - Mejorar validación
2. `src/app/api/webhooks/n8n/route.ts` - Ejecutar validación
3. `src/lib/services/kill-criteria-service.ts` - Servicio completo (NUEVO)

---

### 2. Handoff Humano Proactivo (<1 segundo) ⚠️

**Estado Actual**: Handoff existe pero no optimizado para <1 segundo

**Mejoras Requeridas**:
- ✅ Detección de scoring > 70% en <1 segundo
- ✅ Alerta inmediata al dueño por WhatsApp
- ✅ Pausa automática de IA
- ✅ Mensaje optimizado y directo

**Archivos a Modificar**:
1. `src/lib/whatsapp/handoff-detector.ts` - Optimizar detección
2. `src/lib/agents/actions/whatsapp-operator.ts` - Integrar handoff
3. `src/lib/services/proactive-handoff.ts` - Servicio optimizado (NUEVO)

---

## 🚀 COMANDO FINAL DE ENTREGA

### Script `npm run deploy:agentic` ⚠️

**Estado Actual**: Script básico existe

**Mejoras Requeridas**:
- ✅ Validación completa de todas las APIs
- ✅ Verificación de conectividad
- ✅ Activación de modo Always-On
- ✅ Validación de Kill Criteria
- ✅ Validación de Handoff Humano
- ✅ Reporte detallado de estado

**Archivos a Modificar**:
1. `scripts/deploy-agentic.ts` - Mejorar validación completa

---

## 📊 MAPA DE ARCHIVOS

### Archivos Nuevos a Crear:
1. `src/lib/services/kill-criteria-service.ts` - Servicio completo de Kill Criteria
2. `src/lib/services/proactive-handoff.ts` - Handoff optimizado <1 segundo
3. `src/app/api/kill-criteria/validate/route.ts` - API de validación Kill Criteria

### Archivos a Mejorar:
1. `src/lib/agents/actions/treasurer-actions.ts` - Webhook completo
2. `src/lib/agents/actions/compliance-actions.ts` - Monitoreo proactivo
3. `src/lib/agents/marketing-hologram.ts` - Authority Hack completo
4. `src/lib/n8n/kill-criteria.ts` - Validación completa
5. `src/lib/whatsapp/handoff-detector.ts` - Optimización <1 segundo
6. `src/app/api/webhooks/n8n/route.ts` - Ejecutar Kill Criteria
7. `src/app/api/webhooks/mercadopago/route.ts` - Confirmación automática
8. `scripts/deploy-agentic.ts` - Validación completa

---

## ✅ CHECKLIST DE EJECUCIÓN

- [ ] Mejorar Agente de Cobros (webhook completo)
- [ ] Mejorar Agente Fiscal (monitoreo proactivo)
- [ ] Mejorar Agente Marketing (Authority Hack)
- [ ] Crear servicio Kill Criteria completo
- [ ] Configurar cron-jobs n8n (24h)
- [ ] Optimizar Handoff Humano (<1 segundo)
- [ ] Mejorar script deploy:agentic
- [ ] Validar todas las APIs
- [ ] Activar modo Always-On

---

## 🎯 RESULTADO ESPERADO

**ROGERS IA como Operador Agéntico Proactivo**:
- ✅ Genera Unidades de Valor automáticamente
- ✅ Monitorea DFE proactivamente
- ✅ Valida Kill Criteria cada 24h
- ✅ Handoff Humano en <1 segundo
- ✅ Convierte tráfico en Audiencia Propia
- ✅ Modo Always-On activo

---

**Generado por**: Senior Agentic Systems Architect  
**Método**: BMAD (Best-practice Modular App Development)  
**Fecha**: 2024  
**Estado**: ✅ **PLAN GENERADO - LISTO PARA EJECUCIÓN**













