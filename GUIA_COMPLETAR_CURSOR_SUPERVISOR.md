# 🔧 GUÍA: COMPLETAR WORKFLOW "SUPERVISOR DE CÓDIGO DE CURSOR - MAS"

**Workflow actual:** Supervisor de código de cursor - MAS  
**Nodos actuales:** 7 nodos  
**Nodos faltantes:** 2 nodos críticos

---

## 📋 ANÁLISIS DEL WORKFLOW ACTUAL

### ✅ **Nodos que ya tienes:**

1. ✅ **Webhook - Cursor** (Trigger)
2. ✅ **Validador - Negro Puro** (Code)
3. ✅ **Validador - Límite Lineas** (Code)
4. ✅ **Combinar Validaciones** (Merge)
5. ✅ **Si Aprobado** (IF)
6. ✅ **Responder - Aprobado** (Respond to Webhook)
7. ✅ **Responder - Rechazado** (Respond to Webhook)

---

## ❌ NODOS FALTANTES (2 CRÍTICOS)

### **1. RAG - Consultar Reglas** 🔴 CRÍTICO
- **Tipo:** HTTP Request
- **Propósito:** Consulta reglas de FOCO+ desde Supabase `knowledge_base`
- **Dónde agregar:** Después del webhook, antes de los validadores

### **2. Validador - Comisión Mercado Pago** 🔴 CRÍTICO
- **Tipo:** Code
- **Propósito:** Valida que se reste comisión de Mercado Pago (3.5%)
- **Dónde agregar:** En paralelo con los otros validadores

---

## 🎯 PASO 1: AGREGAR "RAG - Consultar Reglas"

### **Dónde agregar:**
Después del nodo **"Webhook - Cursor"**, antes de los validadores

### **Configuración:**

1. **Agregar nodo:** Arrastra un nodo **"HTTP Request"** desde el panel izquierdo
2. **Renombrar:** `RAG - Consultar Reglas`

3. **Configuración HTTP Request:**

   **Request Method:** `GET`

   **URL:**
   ```
   {{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/knowledge_base
   ```

   **Specify Query Parameters:** ✅ Activado

   **Query Parameters:**
   ```
   tipo: eq.politica
   select: id,contenido,metadata,tipo
   activo: eq.true
   limit: 10
   ```

   **Specify Headers:** ✅ Activado

   **Headers:**
   ```
   apikey: {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
   Authorization: Bearer {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
   ```

   **Options:**
   - Response Format: `JSON`

4. **Conectar:**
   - **Entrada:** Conectar desde la salida de **"Webhook - Cursor"**
   - **Salida:** Conectar a **"Combinar Validaciones"** (para incluir reglas en el merge)

---

## 🎯 PASO 2: AGREGAR "Validador - Comisión Mercado Pago"

### **Dónde agregar:**
En paralelo con **"Validador - Negro Puro"** y **"Validador - Límite Lineas"**

### **Configuración:**

1. **Agregar nodo:** Arrastra un nodo **"Code"**
2. **Renombrar:** `Validador - Comisión Mercado Pago`

3. **Código JavaScript:**

```javascript
// Validador - Comisión Mercado Pago (3.5%)
const body = $input.item.json.body || $input.item.json;
const code = body.code || '';

// Detectar si hay lógica de pago
const hasPayment = 
  code.includes('mercadopago') || 
  code.includes('payment') || 
  code.includes('pago') ||
  code.includes('MercadoPago') ||
  code.includes('createPayment') ||
  code.includes('preference');

// Detectar si se resta comisión (3.5%)
const hasCommission = 
  /\*?\s*0?\.?035|3\.5\s*\/\s*100|comision.*3\.5|commission.*3\.5/i.test(code) ||
  code.includes('0.035') ||
  code.includes('* 0.035') ||
  code.includes('* 0.035') ||
  code.includes('monto * 0.035') ||
  code.includes('amount * 0.035') ||
  code.includes('precio * 0.035') ||
  code.includes('price * 0.035');

// Determinar si hay problema
const issue = hasPayment && !hasCommission 
  ? 'Cálculo sin restar comisión Mercado Pago (3.5%). Debe restarse antes de guardar el ingreso neto.' 
  : null;

const approved = !issue;

return {
  json: {
    validator: 'comision_mercadopago',
    hasPayment,
    hasCommission,
    issue,
    approved,
    severity: issue ? 'critical' : null,
    message: approved 
      ? '✅ Comisión Mercado Pago validada correctamente' 
      : '❌ ' + issue
  }
};
```

4. **Conectar:**
   - **Entrada:** Conectar desde la salida de **"Webhook - Cursor"** (en paralelo con los otros validadores)
   - **Salida:** Conectar a **"Combinar Validaciones"** (agregar como tercera entrada)

---

## 🎯 PASO 3: ACTUALIZAR "Combinar Validaciones"

### **Modificar el nodo Merge:**

1. **Click en "Combinar Validaciones"**
2. **Agregar tercera entrada:**
   - En "Mode" o "Modo", selecciona **"Merge"** o **"Combinar"**
   - Asegúrate de tener **3 entradas**:
     - Entrada 1: Validador - Negro Puro
     - Entrada 2: Validador - Límite Lineas
     - Entrada 3: Validador - Comisión Mercado Pago

3. **Configuración del Merge:**
   - **Mode:** `Merge` o `Merge By Index`
   - **Options:** Mantener valores por defecto

---

## 🎯 PASO 4: ACTUALIZAR "Si Aprobado"

### **Modificar la condición IF:**

1. **Click en "Si Aprobado"**
2. **Actualizar condición:**

   **Condition Type:** `Multiple Conditions`

   **Conditions:**
   ```
   Condition 1:
   - Left Value: {{ $json[0]?.approved || false }}
   - Operation: Equal
   - Right Value: true
   
   Condition 2:
   - Left Value: {{ $json[1]?.approved || false }}
   - Operation: Equal
   - Right Value: true
   
   Condition 3:
   - Left Value: {{ $json[2]?.approved || false }}
   - Operation: Equal
   - Right Value: true
   ```

   **Combinator:** `AND` (todas deben ser true)

   **O usar una expresión más simple:**

   ```javascript
   {{ $json[0]?.approved && $json[1]?.approved && $json[2]?.approved }}
   ```

---

## 🎯 PASO 5: ACTUALIZAR RESPUESTAS

### **Modificar "Responder - Aprobado":**

1. **Click en "Responder - Aprobado"**
2. **Response Body:**
   ```json
   {
     "approved": true,
     "verdict": "APROBADO",
     "validators": {
       "negroPuro": {{ $json[0] }},
       "limiteLineas": {{ $json[1] }},
       "comisionMercadoPago": {{ $json[2] }}
     },
     "rules": {{ $('RAG - Consultar Reglas').item.json }},
     "timestamp": "{{ $now }}"
   }
   ```

### **Modificar "Responder - Rechazado":**

1. **Click en "Responder - Rechazado"**
2. **Response Body:**
   ```json
   {
     "approved": false,
     "verdict": "RECHAZADO",
     "validators": {
       "negroPuro": {{ $json[0] }},
       "limiteLineas": {{ $json[1] }},
       "comisionMercadoPago": {{ $json[2] }}
     },
     "issues": [
       {{ $json[0]?.issue ? "\"" + $json[0].issue + "\"" : null }},
       {{ $json[1]?.issue ? "\"" + $json[1].issue + "\"" : null }},
       {{ $json[2]?.issue ? "\"" + $json[2].issue + "\"" : null }}
     ],
     "rules": {{ $('RAG - Consultar Reglas').item.json }},
     "timestamp": "{{ $now }}"
   }
   ```

---

## 📊 DIAGRAMA DE FLUJO COMPLETO

```
[Webhook - Cursor]
        ↓
[RAG - Consultar Reglas] ← NUEVO NODO 1
        ↓
        ├─→ [Validador - Negro Puro]
        ├─→ [Validador - Límite Lineas]
        └─→ [Validador - Comisión Mercado Pago] ← NUEVO NODO 2
                ↓
        [Combinar Validaciones] (3 entradas)
                ↓
        [Si Aprobado]
                ├─ TRUE → [Responder - Aprobado]
                └─ FALSE → [Responder - Rechazado]
```

---

## ✅ CHECKLIST DE VERIFICACIÓN

### **Nodo 1: RAG - Consultar Reglas**
- [ ] Nodo agregado después de "Webhook - Cursor"
- [ ] URL configurada con `$env.NEXT_PUBLIC_SUPABASE_URL`
- [ ] Query parameters: `tipo=eq.politica`, `select`, `activo=eq.true`
- [ ] Headers con `apikey` y `Authorization`
- [ ] Conectado a "Combinar Validaciones"

### **Nodo 2: Validador - Comisión Mercado Pago**
- [ ] Nodo Code agregado en paralelo con otros validadores
- [ ] Código JavaScript copiado correctamente
- [ ] Detecta lógica de pago (mercadopago, payment, pago)
- [ ] Detecta comisión 3.5% (0.035, 3.5/100, etc.)
- [ ] Retorna `approved: false` si falta comisión
- [ ] Conectado a "Combinar Validaciones" (tercera entrada)

### **Nodo: Combinar Validaciones**
- [ ] Tiene 3 entradas (no solo 2)
- [ ] Modo: Merge o Merge By Index
- [ ] Conectado correctamente a "Si Aprobado"

### **Nodo: Si Aprobado**
- [ ] Condición verifica las 3 validaciones
- [ ] Usa `$json[0]`, `$json[1]`, `$json[2]` para acceder a cada validador
- [ ] Combinator: AND (todas deben ser true)

### **Nodos: Responder**
- [ ] "Responder - Aprobado" incluye datos de los 3 validadores
- [ ] "Responder - Rechazado" incluye lista de issues
- [ ] Ambos incluyen reglas de RAG

---

## 🧪 PROBAR EL WORKFLOW

### **Test 1: Código con comisión correcta**

```json
{
  "code": "const monto = 10000; const comision = monto * 0.035; const neto = monto - comision;",
  "filePath": "test.ts"
}
```

**Resultado esperado:** ✅ APROBADO

### **Test 2: Código sin comisión**

```json
{
  "code": "const monto = 10000; const neto = monto; // Guardar en MercadoPago",
  "filePath": "test.ts"
}
```

**Resultado esperado:** ❌ RECHAZADO (issue: "Cálculo sin restar comisión Mercado Pago")

### **Test 3: Código sin lógica de pago**

```json
{
  "code": "export function Component() { return <div>Test</div>; }",
  "filePath": "test.tsx"
}
```

**Resultado esperado:** ✅ APROBADO (no hay lógica de pago, no requiere validación)

---

## 🚨 SOLUCIÓN DE PROBLEMAS

### **Error: "RAG - Consultar Reglas" devuelve array vacío**
- **Causa:** No hay reglas en `knowledge_base` con `tipo='politica'`
- **Solución:** Ejecuta `npx tsx scripts/load-antigravity-rules.ts` para cargar reglas

### **Error: "Combinar Validaciones" solo tiene 2 entradas**
- **Causa:** No conectaste el tercer validador
- **Solución:** Conecta "Validador - Comisión Mercado Pago" como tercera entrada

### **Error: "Si Aprobado" siempre devuelve FALSE**
- **Causa:** La condición no accede correctamente a los arrays
- **Solución:** Usa `$json[0]?.approved`, `$json[1]?.approved`, `$json[2]?.approved`

### **Error: Variables de entorno no encontradas**
- **Causa:** Variables no configuradas en n8n
- **Solución:** Ve a Settings → Environments y agrega `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 📝 NOTAS IMPORTANTES

1. **Orden de validadores:** El orden en "Combinar Validaciones" importa. Usa índices `[0]`, `[1]`, `[2]` consistentemente.

2. **Expresiones n8n:** Todas las expresiones usan sintaxis `{{ }}` de n8n.

3. **Referencias a nodos:** Usa `$('Nombre del Nodo').item.json` para acceder a datos de otros nodos.

4. **Testing:** Prueba cada validador individualmente antes de probar el flujo completo.

---

## 🎯 PRÓXIMOS PASOS

Una vez completados los 2 nodos:

1. ✅ El workflow tendrá 9 nodos (7 originales + 2 nuevos)
2. ✅ Validará 3 reglas críticas (Negro Puro, Límite Líneas, Comisión MP)
3. ✅ Consultará reglas desde Supabase (RAG)
4. ✅ Devolverá respuesta detallada con todos los validadores

**¿Necesitas ayuda con algún paso específico?** Indica qué nodo o error encuentras y te ayudo a resolverlo.





