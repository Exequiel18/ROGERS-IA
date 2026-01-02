# 🔧 CORRECCIÓN: Nodo RAG en n8n - Error 404

## ✅ **CORRECCIÓN APLICADA**

El archivo `docs/n8n-workflows/antigravity-supervisor-enhanced.json` ha sido corregido. El nodo RAG ahora usa GET directo a la tabla `knowledge_base` en lugar de la función RPC inexistente.

---

## ❌ Problema Original

El nodo **"RAG - Consultar Reglas FOCO+"** estaba devolviendo **404 (Not Found)** porque intentaba usar la función RPC `match_knowledge_base` que no existe en tu Supabase.

**URL anterior (incorrecta):**
```
POST {{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/rpc/match_knowledge_base
```

---

## ✅ Solución: Usar Consulta Directa a la Tabla

En lugar de usar la función RPC, debemos consultar directamente la tabla `knowledge_base` usando el REST API de Supabase (como hace `code-supervisor.ts` en tu código).

---

## 🎯 PASO A PASO: Corregir el Nodo RAG

### **1. Abrir el Nodo RAG en n8n**

1. Abre el workflow "Supervisor de código de cursor - MAS"
2. Click en el nodo **"RAG - Consultar Reglas FOCO+"**

---

### **2. Cambiar de POST (RPC) a GET (REST)**

**Configuración Actual (INCORRECTA):**
- **Method:** `POST`
- **URL:** `{{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/rpc/match_knowledge_base`
- **Body:** JSON con parámetros

**Configuración Nueva (CORRECTA):**
- **Method:** `GET`
- **URL:** `{{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/knowledge_base`

---

### **3. Configurar Headers**

**Headers (igual que antes):**
```
apikey: {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
Authorization: Bearer {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
```

---

### **4. Configurar Query Parameters**

**Specify Query Parameters:** ✅ Activado

**Query Parameters:**
```
tipo: eq.politica
activo: eq.true
select: id,contenido,metadata,tipo,categoria
limit: 10
```

**Explicación:**
- `tipo=eq.politica`: Solo reglas de tipo "politica"
- `activo=eq.true`: Solo reglas activas
- `select`: Campos que queremos obtener
- `limit: 10`: Máximo 10 reglas

---

### **5. Eliminar Body (si existe)**

Si el nodo tiene un **Body** configurado, elimínalo completamente (ya no se usa con GET).

---

### **6. Configuración Final del Nodo**

**Resumen de Configuración:**

```
Method: GET
URL: {{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/knowledge_base

Headers:
  apikey: {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
  Authorization: Bearer {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}

Query Parameters:
  tipo: eq.politica
  activo: eq.true
  select: id,contenido,metadata,tipo,categoria
  limit: 10

Options:
  Response Format: JSON
```

---

## 🧪 PROBAR LA CORRECCIÓN

### **Test 1: Ejecutar Workflow Manualmente**

1. En n8n, click en **"Execute Workflow"**
2. O usa el webhook de test:
   ```bash
   curl -X POST https://exequiel999.app.n8n.cloud/webhook-test/supervisor-antigravedad \
     -H "Content-Type: application/json" \
     -d '{
       "body": {
         "code": "const test = true;",
         "filePath": "test.ts"
       }
     }'
   ```

### **Test 2: Verificar Respuesta del Nodo RAG**

Después de ejecutar, verifica que el nodo **"RAG - Consultar Reglas FOCO+"**:
- ✅ No devuelva error 404
- ✅ Devuelva un array de reglas (puede estar vacío si no hay reglas cargadas)
- ✅ Status code: 200 OK

---

## 📋 RESULTADO ESPERADO

**Si hay reglas cargadas en Supabase:**
```json
[
  {
    "id": "uuid-1",
    "contenido": "Regla BMAD: Máximo 500 líneas por archivo...",
    "metadata": { "name": "BMAD Límite", "severity": "critical" },
    "tipo": "politica",
    "categoria": "BMAD"
  },
  {
    "id": "uuid-2",
    "contenido": "Regla Fiscal: Restar 3.5% comisión Mercado Pago...",
    "metadata": { "name": "Comisión MP", "severity": "critical" },
    "tipo": "politica",
    "categoria": "FOCO+"
  }
]
```

**Si NO hay reglas cargadas:**
```json
[]
```

Ambos casos son válidos. El sistema funcionará con las reglas estáticas de los agentes.

---

## ⚠️ NOTA IMPORTANTE: Cargar Reglas en Supabase

Si quieres que el nodo RAG devuelva reglas dinámicas, necesitas cargarlas en Supabase:

### **Opción 1: Usar el Script de Carga**

```bash
npx tsx scripts/load-antigravity-rules.ts
```

Este script carga 7 reglas críticas en `knowledge_base`.

### **Opción 2: Cargar Manualmente en Supabase**

1. Ve a tu proyecto Supabase: `https://supabase.com/dashboard/project/phcfmhxlixdogveondji`
2. Ve a **Table Editor** → `knowledge_base`
3. Inserta registros con:
   - `tipo`: `'politica'`
   - `activo`: `true`
   - `contenido`: Texto de la regla
   - `metadata`: JSON con `{ "name": "...", "severity": "..." }`

---

## ✅ CHECKLIST DE VERIFICACIÓN

- [x] Nodo RAG cambiado de POST a GET ✅ **APLICADO EN JSON**
- [x] URL cambiada a `/rest/v1/knowledge_base` ✅ **APLICADO EN JSON**
- [x] Query Parameters configurados correctamente ✅ **APLICADO EN JSON**
- [x] Headers configurados con credenciales ✅ **APLICADO EN JSON**
- [x] Body eliminado (reemplazado por query params) ✅ **APLICADO EN JSON**
- [ ] Workflow importado en n8n desde el JSON corregido
- [ ] Workflow guardado y publicado en n8n
- [ ] Test ejecutado sin error 404
- [ ] Respuesta del nodo RAG es 200 OK (aunque array vacío)

---

## 🎯 PRÓXIMOS PASOS

### **1. Importar el Workflow Corregido en n8n**

El archivo `docs/n8n-workflows/antigravity-supervisor-enhanced.json` ya está corregido. Sigue estos pasos:

1. Abre tu n8n: `https://exequiel999.app.n8n.cloud`
2. Ve a **Workflows** → **Import from File**
3. Selecciona el archivo: `docs/n8n-workflows/antigravity-supervisor-enhanced.json`
4. Guarda y activa el workflow

### **2. Verificar que Funciona**

Una vez importado:

1. ✅ El workflow funcionará completamente (aunque RAG devuelva array vacío)
2. ✅ Los agentes seguirán funcionando con reglas estáticas
3. ✅ Si cargas reglas en Supabase, el RAG las usará dinámicamente

### **3. Cargar Reglas en Supabase (Opcional)**

**¿Necesitas ayuda para cargar las reglas en Supabase?** Puedo ayudarte a ejecutar el script o crear las reglas manualmente.



