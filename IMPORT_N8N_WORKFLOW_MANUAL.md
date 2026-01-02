# 🚀 ACTIVACIÓN FINAL: Importar Workflow Antigravity en n8n

**Fecha**: 30 de Diciembre, 2025  
**Sistema**: 95% Completo  
**Última tarea**: Importar workflow en n8n cloud

---

## 📍 INSTRUCCIONES EXACTAS

### Paso 1: Abrir el Menú de Importación

1. **Navega a tu n8n**: [https://exequiel999.app.n8n.cloud](https://exequiel999.app.n8n.cloud)
2. **Abre cualquier workflow** (o crea uno nuevo)
3. **Haz clic en los 3 puntos `...`** en la esquina superior derecha
4. Verás el menú como en esta captura:

![Menu de importación en n8n](file:///C:/Users/Exequiel%20rogers/.gemini/antigravity/brain/1256b4f9-9498-40be-b553-cdcdbb417bb8/.system_generated/click_feedback/click_feedback_1767114916730.png)

### Paso 2: Seleccionar "Import from file..."

Hay **dos opciones de importación**:

#### ✅ Opción A: Import from file (RECOMENDADO)

1. Haz clic en **"Import from file..."**
2. Selecciona el archivo:
   ```
   c:\Users\Exequiel rogers\Desktop\ROGERS IA\docs\n8n-workflows\antigravity-supervisor-enhanced.json
   ```
3. Confirma la importación

#### 🌐 Opción B: Import from URL

![Dialog de Import from URL](file:///C:/Users/Exequiel%20rogers/.gemini/antigravity/brain/1256b4f9-9498-40be-b553-cdcdbb417bb8/.system_generated/click_feedback/click_feedback_1767114924855.png)

Esta opción requiere que el archivo esté en una URL pública. **No es viable para archivos locales**.

---

## 🔧 Paso 3: Configurar Variables de Entorno en n8n

Una vez importado, el workflow necesita estas variables:

### En n8n Cloud → Settings → Environment Variables:

```env
NEXT_PUBLIC_SUPABASE_URL=<tu URL de Supabase>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<tu anon key>
```

> **Encuentra estos valores en**: `c:\Users\Exequiel rogers\Desktop\ROGERS IA\.env.local`

### Cómo agregar variables en n8n:

1. Ve a **Settings** (ícono de engranaje ⚙️)
2. Busca **"Environment variables"** o **"Variables"**
3. Agrega cada variable con su valor correspondiente

---

## ▶️ Paso 4: Activar el Workflow

Una vez importado y configurado:

1. **Busca el toggle** en la esquina superior derecha del workflow
2. **Cambia de OFF a ON** ▶️
3. Verifica que muestre **"Active"** en verde

---

## ✅ Paso 5: Verificar Funcionamiento

### Opción 1: Test Manual desde n8n

1. En el workflow, haz clic en **"Execute Workflow"**
2. Agregar datos de prueba en el webhook node
3. Ver resultados

### Opción 2: Test desde tu Terminal

```bash
cd "c:\Users\Exequiel rogers\Desktop\ROGERS IA"
npx tsx scripts/test-antigravity-supervisor.ts
```

**Resultado esperado**:
```json
{
  "approved": false,
  "verdict": "rejected",
  "message": "❌ Código rechazado. Viola reglas críticas",
  "criticalIssues": ["CRÍTICO: Uso de negro puro detectado..."]
}
```

---

## 🎯 ¿Qué hace este workflow?

El workflow **"Antigravity Supervisor - Director de Vuelo"** ejecuta **3 agentes especializados**:

### 🧙 Wizard Fiscal
- Valida cálculos de ROI
- Detecta si se resta comisión Mercado Pago (3.5%)
- **Bloquea deploy** si falta protección de margen

### 👁️ Vigilante UX
- Prohíbe negro puro (#000000) → usar #121212
- Valida botones mínimo 56dp (h-14)
- Alerta si TTFV > 3 minutos

### 🛡️ Guardián Arquitectura
- Límite 500 líneas por archivo
- Estructura `/src` obligatoria
- Detecta exceso de `any` en TypeScript

---

## 🎉 RESULTADO FINAL

Una vez completados estos pasos:

✅ **Knowledge Base**: 7 reglas cargadas en Supabase  
✅ **Workflow n8n**: Importado y activado  
✅ **Integración Cursor**: Lista para usar  

### El sistema está **100% OPERATIVO** ✈️

El **Director de Vuelo** ahora supervisa cada commit antes del deploy.

---

## 🆘 Solución de Problemas

### "Unauthorized" en n8n
- Refresca la página y vuelve a iniciar sesión
- Verifica que tu sesión esté activa

### "Environment variables not found"
- Asegúrate de configurar las variables en **Settings → Environment**
- Reinicia el workflow después de agregar variables

### "Workflow execution failed"
- Verifica que Supabase esté accesible
- Revisa los logs de cada node para identificar el error

---

## 📚 Documentación Relacionada

- **Estado completo**: [ANTIGRAVITY_STATUS_FINAL.md](file:///c:/Users/Exequiel%20rogers/Desktop/ROGERS%20IA/ANTIGRAVITY_STATUS_FINAL.md)
- **Workflow JSON**: [antigravity-supervisor-enhanced.json](file:///c:/Users/Exequiel%20rogers/Desktop/ROGERS%20IA/docs/n8n-workflows/antigravity-supervisor-enhanced.json)
- **Test script**: [test-antigravity-supervisor.ts](file:///c:/Users/Exequiel%20rogers/Desktop/ROGERS%20IA/scripts/test-antigravity-supervisor.ts)

---

**🎯 Próximo paso**: Una vez activado, ejecutar pruebas y agregar más reglas de supervivencia según sea necesario.

---

*Última actualización: 30/12/2025 14:13*  
*Tiempo estimado de activación: 5-10 minutos* ⏱️
