# ✅ CHECKLIST DE ACTIVACIÓN - TOOLLOOPAGENT
## De Instalación a Operador Agéntico en 10 Minutos

---

## 🔧 FASE 1: INSTALACIÓN (2 minutos)

- [ ] **Node.js verificado**: `node -v` devuelve versión (v20.x o superior)
- [ ] **npm disponible**: `npm -v` devuelve versión
- [ ] **Dependencias instaladas**: `npm install` ejecutado sin errores
- [ ] **AI SDK 6 instalado**: `npm list ai` muestra `ai@^6.0.0`
- [ ] **OpenAI SDK instalado**: `npm list @ai-sdk/openai` muestra versión

---

## 🔑 FASE 2: CONFIGURACIÓN (3 minutos)

- [ ] **OPENAI_API_KEY configurado**: En `.env.local`
- [ ] **Supabase configurado**: `NEXT_PUBLIC_SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`
- [ ] **Mercado Pago configurado**: `MERCADOPAGO_ACCESS_TOKEN`
- [ ] **WhatsApp configurado**: `WHATSAPP_ACCESS_TOKEN` (opcional)

---

## 🧠 FASE 3: CURAR "PROBLEMA DEL CONTEXTO" (3 minutos)

### Opción A: Script Automático (Recomendado)

```bash
npm run load:business-data <tu-user-id>
```

### Opción B: API Manual

```bash
POST http://localhost:3000/api/knowledge/load
{
  "userId": "tu-user-id",
  "content": "Precio de consultoría: $50,000 ARS",
  "type": "precio",
  "category": "servicios"
}
```

### Datos Mínimos a Cargar:

- [ ] **Precios**: Precio de consultoría, servicios, Exploration Milestones
- [ ] **Servicios**: Descripción de servicios principales
- [ ] **FAQs**: Preguntas frecuentes sobre ROGERS IA
- [ ] **Compliance**: Información sobre monitoreo DFE
- [ ] **Métricas**: Explicación de 4 Números Mágicos

**Resultado**: La IA conoce tu negocio real, no responde genéricamente.

---

## 🚀 FASE 4: ACTIVAR TOOLLOOPAGENT (1 minuto)

### Verificar que esté activo:

```bash
POST http://localhost:3000/api/agents/tool-loop
{
  "userId": "tu-user-id",
  "prompt": "Cliente pregunta por precios. Califica el lead y genera link de pago si scoring > 70%."
}
```

**Resultado esperado**:
- ✅ Agente razona automáticamente (hasta 20 pasos)
- ✅ Califica lead usando Scoring Determinista
- ✅ Si scoring > 70%, pide aprobación para generar link de pago
- ✅ Usuario aprueba/deniega en celular

- [ ] **ToolLoopAgent probado**: Respuesta exitosa
- [ ] **Herramientas funcionando**: `qualify_lead`, `generate_payment_link`, etc.
- [ ] **Aprobación funcionando**: UI muestra solicitudes pendientes

---

## 🛡️ FASE 5: ACTIVAR ESCUDO LEGAL (1 minuto)

### Activar Monitoreo DFE:

```bash
POST http://localhost:3000/api/compliance/activate-dfe-tranquility
{
  "userId": "tu-user-id"
}
```

- [ ] **Monitoreo DFE activado**: Confirmación recibida
- [ ] **Alertas configuradas**: WhatsApp del dueño configurado
- [ ] **Verificación semanal**: Se ejecuta automáticamente (Lunes 10 AM)

**Resultado**: Alertas proactivas si hay notificaciones en ARCA.

---

## 📊 FASE 6: VERIFICAR 4 NÚMEROS MÁGICOS (1 minuto)

**Dashboard**: `http://localhost:3000/dashboard`

- [ ] **Conversaciones Totales**: Se muestra correctamente
- [ ] **Leads Calificados**: Muestra leads con scoring > 70%
- [ ] **Ventas/Señas Cobradas (ARS)**: Muestra monto en ARS
- [ ] **Tarea Semanal Crítica**: Muestra tarea actual

**Si no muestra dinero o tiempo ahorrado**: El sistema necesita un pivote estratégico.

---

## 🎯 RESULTADO FINAL

**Después de completar este checklist**:

✅ **ToolLoopAgent operativo**: Razona y actúa automáticamente (hasta 20 pasos)  
✅ **Context Engine activo**: IA conoce tu negocio real  
✅ **Monitoreo DFE activo**: Alertas proactivas de cumplimiento fiscal  
✅ **Dashboard funcional**: Muestra Unidades de Valor en tiempo real  
✅ **WhatsApp integrado**: Inicia ToolLoopAgent automáticamente al recibir mensaje  

**ROGERS IA está en modo Autopiloto. El piloto automático llevará a tus clientes directamente a la meta de la facturación.** 🚀

---

## ⚠️ TROUBLESHOOTING

### Si npm no funciona:
1. Cerrar y reabrir VS Code
2. Verificar Node.js: `node -v`
3. Reinstalar Node.js si es necesario

### Si ToolLoopAgent no razona:
1. Verificar `OPENAI_API_KEY` en `.env.local`
2. Verificar que `knowledge_base` tenga datos
3. Revisar logs en consola

### Si no muestra Unidades de Valor:
1. Verificar que Mercado Pago esté configurado
2. Probar generación manual de link de pago
3. Verificar webhook de Mercado Pago

---

**Generado por**: Senior AI Transformation Partner (AITP)  
**Método**: BMAD (Best-practice Modular App Development)  
**Fecha**: 2024  
**Estado**: ✅ **LISTO PARA ACTIVACIÓN**













