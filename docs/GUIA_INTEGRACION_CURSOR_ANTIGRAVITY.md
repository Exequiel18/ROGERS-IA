# 🎯 Guía de Integración: Cursor → Antigravity (MCP)

## Objetivo

Conectar Cursor con el sistema de supervisión Antigravity en n8n para validar código en tiempo real antes del guardado/deploy.

---

## Arquitectura

```
Cursor (Editor)
    ↓
MCP Script (cursor-antigravity-mcp.ts)
    ↓ HTTP POST
n8n Webhook (antigravity-supervisor)
    ↓
Antigravity Director de Vuelo
    ├── Wizard Fiscal (comisión MP 3.5%)
    ├── Vigilante UX (56dp, no #000000)
    └── Guardián Arquitectura (BMAD 500 líneas)
    ↓
Decisión Binaria → Aprobado/Rechazado
    ↓ Response
Cursor (muestra veredicto)
```

---

## Paso 1: Configurar n8n

### 1.1 Importar Workflow

1. Abre n8n: `http://localhost:5678` (o tu instancia cloud)
2. Click en **"Workflows"** → **"+ Create Workflow"**
3. Click en **"⋯"** → **"Import from File"**
4. Selecciona: `docs/n8n-workflows/antigravity-supervisor-enhanced.json`
5. **Activa el workflow**: Toggle en la esquina superior derecha → ON

### 1.2 Configure Variables de Entorno en n8n

En n8n, ve a **Settings** → **Environments** y agrega:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_aqui
```

### 1.3 Verificar Webhook URL

El workflow expone este endpoint:
```
http://localhost:5678/webhook/antigravity-supervisor
```

Si tienes n8n en cloud:
```
https://tu-instancia.n8n.cloud/webhook/antigravity-supervisor
```

---

## Paso 2: Cargar Reglas en Supabase

Antes de usar el supervisor, debes cargar las reglas de FOCO+ en la Knowledge Base:

```bash
# Desde la raíz del proyecto
npx tsx scripts/load-antigravity-rules.ts
```

Esto carga 7 reglas críticas:
1. ✅ Protección ROI Local (comisión MP 3.5%)
2. ✅ Higiene Visual (no #000000, usar #121212)
3. ✅ Botones Accesibles (56dp mínimo)
4. ✅ Límite BMAD (500 líneas)
5. ✅ TTFV < 3 minutos
6. ✅ Modularidad (fracturar archivos grandes)
7. ✅ Compliance Argentina (AFIP/ARCA)

---

## Paso 3: Configurar Cursor

### 3.1 Agregar Variable de Entorno

En tu `.env.local`:

```bash
# n8n Antigravity Supervisor
N8N_WEBHOOK_URL=http://localhost:5678/webhook/antigravity-supervisor
```

### 3.2 Probar Integración

Prueba con un archivo real:

```bash
# Validar componente WizardFiscal
npx tsx scripts/cursor-antigravity-mcp.ts src/components/WizardFiscal.tsx

# Validar motor de referidos
npx tsx scripts/cursor-antigravity-mcp.ts src/lib/engines/ReferralEngine.ts
```

---

## Paso 4: Automatizar con Git Hooks (Opcional)

### 4.1 Crear Pre-Commit Hook

Crea `.git/hooks/pre-commit`:

```bash
#!/bin/bash

echo "🛫 Antigravity: Validando código antes de commit..."

# Obtener archivos staged
CHANGED_FILES=$(git diff --cached --name-only --diff-filter=ACM | grep -E '\.(ts|tsx|js|jsx)$')

if [ -z "$CHANGED_FILES" ]; then
  echo "✅ No hay archivos de código para validar"
  exit 0
fi

# Validar cada archivo
FAILED=0
for FILE in $CHANGED_FILES; do
  echo "Validando: $FILE"
  npx tsx scripts/cursor-antigravity-mcp.ts "$FILE"
  
  if [ $? -ne 0 ]; then
    FAILED=1
  fi
done

if [ $FAILED -eq 1 ]; then
  echo ""
  echo "❌ Antigravity rechazó el commit. Corrige los issues críticos."
  exit 1
fi

echo "✅ Todos los archivos aprobados por Antigravity"
exit 0
```

Hazlo ejecutable:
```bash
chmod +x .git/hooks/pre-commit
```

---

## Paso 5: Usar en Cursor

### 5.1 Comando Manual

Cuando edites un archivo, valídalo antes de guardar:

```bash
npx tsx scripts/cursor-antigravity-mcp.ts <archivo>
```

### 5.2 Interpretar el Veredicto

**✅ Aprobado:**
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ CÓDIGO APROBADO
   Código aprobado. Cumple reglas de supervivencia FOCO+

📊 REPORTE DE AGENTES:

💰 Wizard Fiscal: ✅ Aprobado
🎨 Vigilante UX: ✅ Aprobado
🏗️  Guardián Arquitectura: ✅ Aprobado
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**❌ Rechazado:**
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
❌ CÓDIGO RECHAZADO
   Código rechazado. Viola reglas críticas

📊 REPORTE DE AGENTES:

💰 Wizard Fiscal: ❌ Rechazado
   ⚠️  CRÍTICO: Cálculo de ROI sin restar comisión Mercado Pago (3.5%)
   💡 Agregar: const comisionMP = monto * 0.035; const neto = monto - comisionMP;

🎨 Vigilante UX: ❌ Rechazado
   ⚠️  CRÍTICO: Uso de negro puro detectado. Usar #121212

🏗️  Guardián Arquitectura: ✅ Aprobado

🚨 ISSUES CRÍTICOS (BLOQUEAN DEPLOY):
   • CRÍTICO: Cálculo de ROI sin restar comisión Mercado Pago (3.5%)
   • CRÍTICO: Uso de negro puro detectado. Usar #121212
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## Troubleshooting

### Error: "Cannot connect to n8n webhook"

**Solución:**
1. Verifica que n8n esté corriendo: `http://localhost:5678`
2. Confirma que el workflow esté activo (toggle ON)
3. Verifica la URL del webhook en `.env.local`

### Error: "Knowledge base rules not found"

**Solución:**
Carga las reglas en Supabase:
```bash
npx tsx scripts/load-antigravity-rules.ts
```

### n8n devuelve error 500

**Solución:**
1. Verifica variables de entorno en n8n (Supabase URL y KEY)
2. Revisa logs del workflow en n8n (Executions tab)
3. Confirma que la tabla `knowledge_base` existe en Supabase

---

## Ejemplo de Flujo Completo

```bash
# 1. Editar archivo en Cursor
# src/components/WizardFiscal.tsx

# 2. Validar antes de guardar
npx tsx scripts/cursor-antigravity-mcp.ts src/components/WizardFiscal.tsx

# 3. Si aprobado (exit code 0) → Guardar y commit
# Si rechazado (exit code 1) → Corregir issues

# 4. Una vez corregido, validar nuevamente
npx tsx scripts/cursor-antigravity-mcp.ts src/components/WizardFiscal.tsx

# 5. Commit (con pre-commit hook automático)
git add src/components/WizardFiscal.tsx
git commit -m "feat: agregar wizard fiscal con comisión MP"
```

---

## Ventajas de esta Integración

✅ **Pair Programming Automático**: Antigravity revisa tu código como un senior developer  
✅ **Zero Bugs Fiscales**: No más cálculos incorrectos de ROI  
✅ **UX Consistente**: Todos los botones son accesibles (56dp)  
✅ **Arquitectura BMAD**: Límite de 500 líneas vigilado automáticamente  
✅ **Auditoría Completa**: Todo queda registrado en `agent_logs`  

---

**Director de Vuelo activado. ✈️ Listo para supervisar.**
