# 🚀 PLAN DE MIGRACIÓN A AI SDK 6 - ROGERS IA
## De Pasante a Gerente de Operaciones (ToolLoopAgent)

> **"Vos dejás de picar piedra y empezás a dirigir la cantera"**

---

## 📋 OBJETIVO

Migrar ROGERS IA al AI SDK 6 de Vercel con ToolLoopAgent para operación autónoma. El sistema razona solo; el usuario solo da el OK final en el celular.

---

## 🎯 TAREAS TÉCNICAS

### 1. ✅ Configuración del ToolLoopAgent

**Archivo**: `src/lib/agents/engine.ts` (NUEVO)

**Implementación**:
- Clase `ToolLoopAgent` usando AI SDK 6
- Bucle automático hasta 20 pasos (`stepCountIs(20)`)
- Integración con herramientas existentes
- Context Engine (RAG) integrado

**Herramientas a Exponer**:
- `generate_payment_link` - Generar link de Mercado Pago
- `check_dfe_status` - Verificar DFE
- `qualify_lead` - Calificar lead
- `send_whatsapp_message` - Enviar mensaje
- `create_value_unit` - Crear Unidad de Valor
- `analyze_saas_sprawl` - Analizar SaaS Sprawl

---

### 2. ✅ Protocolo de Permisos (Human-in-the-Loop)

**Herramientas Sensibles** (needsApproval: true):
- `generate_payment_link` - Mercado Pago
- `delete_client_data` - Borrado de DB
- `deploy_to_production` - Deploy
- `update_fiscal_config` - Configuración fiscal

**UI de Aprobación**:
- Componente React: `src/components/agents/ToolApprovalDialog.tsx`
- API: `src/app/api/agents/approval/route.ts`
- Notificación: WhatsApp al dueño

**Flujo**:
```
Agente necesita acción sensible → 
Envía notificación → 
Usuario aprueba/deniega → 
Agente continúa o detiene
```

---

### 3. ✅ Persistencia y Durabilidad (Vercel Workflow)

**Configuración**:
- Usar `use workflow` de AI SDK 6
- Procesos largos (auditorías) no se cortan por timeout
- Reanudación automática si hay interrupción
- Estado persistente en Supabase

**Casos de Uso**:
- AI Audit (10+ minutos)
- Análisis de SaaS Sprawl
- Generación de reportes largos

---

### 4. ✅ Orquestación Proactiva (n8n + WhatsApp)

**Trigger Automático**:
- WhatsApp recibe mensaje → 
- Detecta lead → 
- Inicia ToolLoopAgent automáticamente → 
- Califica lead → 
- Genera link de pago (si scoring > 70%)

**Sin intervención manual**: El agente opera solo.

---

## 📊 MAPA DE ARCHIVOS

### Archivos Nuevos:
1. `src/lib/agents/engine.ts` - ToolLoopAgent principal
2. `src/components/agents/ToolApprovalDialog.tsx` - UI de aprobación
3. `src/app/api/agents/approval/route.ts` - API de aprobación
4. `src/app/api/agents/tool-loop/route.ts` - API del ToolLoopAgent
5. `src/lib/agents/tools/index.ts` - Definición de herramientas
6. `src/lib/agents/tools/payment-tool.ts` - Herramienta de pago
7. `src/lib/agents/tools/compliance-tool.ts` - Herramienta fiscal
8. `src/lib/agents/tools/qualification-tool.ts` - Herramienta de calificación

### Archivos a Modificar:
1. `package.json` - Agregar AI SDK 6
2. `src/app/api/webhooks/whatsapp/route.ts` - Iniciar ToolLoopAgent
3. `src/lib/integrations/n8n/orchestrator.ts` - Integrar ToolLoopAgent

---

## ✅ CHECKLIST DE EJECUCIÓN

- [ ] Instalar AI SDK 6 de Vercel
- [ ] Implementar ToolLoopAgent (20 pasos)
- [ ] Configurar herramientas con permisos
- [ ] Crear UI de aprobación
- [ ] Configurar Vercel Workflow
- [ ] Vincular trigger WhatsApp
- [ ] Probar flujo completo

---

**Generado por**: Senior AI Engineer  
**Método**: BMAD (Best-practice Modular App Development)  
**Fecha**: 2024  
**Estado**: ✅ **PLAN GENERADO - LISTO PARA EJECUCIÓN**













