# 🔄 COMUNICACIÓN BIDIRECCIONAL: Cursor ↔ Antigravity

## 🎯 OBJETIVO

Establecer comunicación bidireccional entre **Cursor**, **Antigravity** y sus **3 sub-agentes** para colaborar en la construcción de ROGERS IA.

---

## 🏗️ ARQUITECTURA DE COMUNICACIÓN

```
┌─────────────────────────────────────────────────────────────┐
│                    CURSOR (Tú y Yo)                         │
│                  + Antigravity (Director)                  │
│                  + 3 Sub-Agentes                            │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ API: /api/antigravity/communicate
                           ↓
┌─────────────────────────────────────────────────────────────┐
│              Knowledge Base (Supabase)                      │
│         - Almacena todas las comunicaciones                │
│         - Contexto para RAG                                 │
│         - Historial de colaboración                        │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ agent_logs
                           ↓
┌─────────────────────────────────────────────────────────────┐
│              Auditoría Completa                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🤖 AGENTES DISPONIBLES

### **1. Antigravity (Director de Vuelo)**
- **Rol**: Coordina los 3 sub-agentes
- **Capacidades**: Supervisión general, decisiones binarias

### **2. Wizard Fiscal** 💰
- **Rol**: Especialista en compliance fiscal y protección de ROI
- **Capacidades**:
  - Validar comisión Mercado Pago (3.5%)
  - Verificar compliance AFIP/ARCA
  - Proteger margen de ganancia
  - Detectar cálculos incorrectos de ROI

### **3. Vigilante UX** 🎨
- **Rol**: Especialista en accesibilidad y experiencia de usuario
- **Capacidades**:
  - Validar botones accesibles (56dp mínimo)
  - Detectar uso de negro puro (#000000)
  - Verificar TTFV < 3 minutos
  - Optimizar formularios y wizards

### **4. Guardián Arquitectura** 🏗️
- **Rol**: Especialista en arquitectura BMAD y modularidad
- **Capacidades**:
  - Validar límite de 500 líneas por archivo
  - Verificar estructura /src
  - Detectar exceso de "any"
  - Fracturar archivos grandes

---

## 🚀 CÓMO USAR LA COMUNICACIÓN

### **Opción 1: Desde Cursor (Script)**

#### **Compartir una Idea:**
```bash
npx tsx scripts/cursor-antigravity-collaborate.ts idea "Implementar sistema de scoring determinista"
```

#### **Preguntar a un Agente:**
```bash
npx tsx scripts/cursor-antigravity-collaborate.ts ask wizard_fiscal "¿Cómo validar que se reste la comisión de Mercado Pago?"
```

#### **Ver Mensajes:**
```bash
npx tsx scripts/cursor-antigravity-collaborate.ts messages
npx tsx scripts/cursor-antigravity-collaborate.ts messages wizard_fiscal
```

#### **Listar Agentes:**
```bash
npx tsx scripts/cursor-antigravity-collaborate.ts agents
```

---

### **Opción 2: Desde Código TypeScript**

```typescript
import { getAntigravityCommunicationClient } from '@/lib/antigravity/communication-client'

const client = getAntigravityCommunicationClient()

// Compartir idea
await client.shareIdea('Implementar sistema de scoring', {
  priority: 'high',
  context: 'ROGERS IA necesita scoring para priorizar leads'
})

// Preguntar a un agente
await client.askAgent('wizard_fiscal', '¿Cómo validar comisión MP?', {
  code: 'const monto = 10000; const neto = monto;'
})

// Consultar mensajes
const messages = await client.getMessages('wizard_fiscal', 10)
```

---

### **Opción 3: Desde API Endpoint**

#### **Enviar Mensaje a Antigravity:**
```bash
POST http://localhost:3000/api/antigravity/communicate
Content-Type: application/json

{
  "from": "cursor",
  "to": "wizard_fiscal",
  "type": "question",
  "content": "¿Cómo validar que se reste la comisión de Mercado Pago?",
  "priority": "high",
  "context": {
    "code": "const monto = 10000; const neto = monto;"
  }
}
```

#### **Consultar Mensajes:**
```bash
GET http://localhost:3000/api/antigravity/communicate?from=wizard_fiscal&limit=10
```

---

## 📋 TIPOS DE MENSAJES

### **1. Suggestion (Sugerencia)**
Antigravity sugiere una mejora o cambio:
```json
{
  "from": "vigilante_ux",
  "to": "cursor",
  "type": "suggestion",
  "content": "Este botón debería ser h-14 en lugar de h-10 para accesibilidad",
  "context": {
    "filePath": "src/components/Button.tsx",
    "line": 45
  },
  "priority": "high"
}
```

### **2. Question (Pregunta)**
Antigravity pregunta algo:
```json
{
  "from": "guardian_arquitectura",
  "to": "cursor",
  "type": "question",
  "content": "¿Este archivo debería fracturarse? Tiene 520 líneas.",
  "context": {
    "filePath": "src/components/Dashboard.tsx",
    "lineCount": 520
  },
  "priority": "critical"
}
```

### **3. Idea (Idea)**
Antigravity comparte una idea:
```json
{
  "from": "wizard_fiscal",
  "to": "cursor",
  "type": "idea",
  "content": "Podríamos crear un helper function para calcular neto después de comisión MP",
  "priority": "medium"
}
```

### **4. Feedback (Feedback)**
Antigravity da feedback:
```json
{
  "from": "antigravity",
  "to": "cursor",
  "type": "feedback",
  "content": "El código está bien estructurado, pero falta validar comisión MP",
  "context": {
    "filePath": "src/lib/valor/tracking.ts"
  },
  "priority": "high"
}
```

### **5. Approval (Aprobación)**
Antigravity aprueba código:
```json
{
  "from": "antigravity",
  "to": "cursor",
  "type": "approval",
  "content": "Código aprobado. Todos los agentes están de acuerdo.",
  "priority": "low"
}
```

### **6. Rejection (Rechazo)**
Antigravity rechaza código:
```json
{
  "from": "wizard_fiscal",
  "to": "cursor",
  "type": "rejection",
  "content": "Código rechazado: falta restar comisión MP",
  "context": {
    "issue": "Cálculo sin restar comisión Mercado Pago (3.5%)",
    "recommendation": "Agregar: const comisionMP = monto * 0.035; const neto = monto - comisionMP;"
  },
  "priority": "critical"
}
```

---

## 🔄 FLUJO DE COLABORACIÓN

### **Ejemplo 1: Cursor pregunta, Antigravity responde**

```
1. Cursor: "¿Cómo implementar validación de comisión MP?"
   ↓
2. Wizard Fiscal (vía Antigravity): "Debes restar 3.5% antes de guardar neto"
   ↓
3. Cursor: Implementa la solución
   ↓
4. Cursor: Envía código para validación
   ↓
5. Wizard Fiscal: ✅ Aprobado
```

### **Ejemplo 2: Antigravity sugiere, Cursor implementa**

```
1. Vigilante UX: "Este botón debería ser h-14 para accesibilidad"
   ↓
2. Cursor: Recibe sugerencia
   ↓
3. Cursor: Corrige el botón
   ↓
4. Cursor: Notifica a Vigilante UX
   ↓
5. Vigilante UX: ✅ Aprobado
```

---

## 🎯 CASOS DE USO

### **1. Construcción Colaborativa**

**Cursor pregunta:**
```bash
npx tsx scripts/cursor-antigravity-collaborate.ts ask guardian_arquitectura "¿Cómo estructurar el sistema de scoring?"
```

**Antigravity responde:**
- Guardián Arquitectura sugiere estructura modular
- Wizard Fiscal valida que se considere comisión MP
- Vigilante UX asegura TTFV < 3 min

**Cursor implementa** con todas las sugerencias

---

### **2. Validación en Tiempo Real**

**Cursor envía código:**
```bash
npx tsx scripts/cursor-antigravity-mcp.ts src/lib/scoring.ts
```

**Antigravity valida:**
- Wizard Fiscal: ✅ Comisión MP validada
- Vigilante UX: ✅ Botones accesibles
- Guardián Arquitectura: ✅ Estructura correcta

**Resultado**: ✅ Aprobado

---

### **3. Brainstorming Colaborativo**

**Cursor comparte idea:**
```bash
npx tsx scripts/cursor-antigravity-collaborate.ts idea "Implementar sistema de referidos con tracking automático"
```

**Antigravity responde:**
- Wizard Fiscal: "Asegurar que referidos no afecten comisión MP"
- Vigilante UX: "Onboarding de referidos debe ser < 3 min"
- Guardián Arquitectura: "Crear módulo separado en /src/lib/referrals"

**Cursor implementa** con todas las consideraciones

---

## 📊 ALMACENAMIENTO

Todas las comunicaciones se guardan en:

1. **`knowledge_base`** (Supabase)
   - Tipo: `comunicacion`
   - Categoría: `antigravity_<agente>`
   - Usado para contexto RAG futuro

2. **`agent_logs`** (Supabase)
   - Tipo: `comunicacion`
   - Metadata completa del mensaje
   - Auditoría completa

---

## 🔧 CONFIGURACIÓN

### **Variables de Entorno:**

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
```

---

## 🧪 PROBAR LA COMUNICACIÓN

### **Test 1: Compartir Idea**
```bash
npx tsx scripts/cursor-antigravity-collaborate.ts idea "Implementar sistema de scoring determinista"
```

### **Test 2: Preguntar a Agente**
```bash
npx tsx scripts/cursor-antigravity-collaborate.ts ask wizard_fiscal "¿Cómo validar comisión MP?"
```

### **Test 3: Ver Mensajes**
```bash
npx tsx scripts/cursor-antigravity-collaborate.ts messages
```

---

## ✅ CHECKLIST DE ACTIVACIÓN

- [x] API de comunicación creada (`/api/antigravity/communicate`)
- [x] Cliente de comunicación creado (`communication-client.ts`)
- [x] Script de colaboración creado (`cursor-antigravity-collaborate.ts`)
- [x] Almacenamiento en `knowledge_base`
- [x] Almacenamiento en `agent_logs`
- [ ] Probar comunicación bidireccional
- [ ] Configurar webhook de Antigravity → Cursor (opcional)

---

## 🎯 PRÓXIMOS PASOS

1. **Probar comunicación:**
   ```bash
   npx tsx scripts/cursor-antigravity-collaborate.ts idea "Test de comunicación"
   ```

2. **Consultar mensajes:**
   ```bash
   npx tsx scripts/cursor-antigravity-collaborate.ts messages
   ```

3. **Colaborar en ROGERS IA:**
   - Cursor pregunta
   - Antigravity responde
   - Implementamos juntos

---

**Sistema de comunicación bidireccional activado. Listo para colaborar** 🚀





