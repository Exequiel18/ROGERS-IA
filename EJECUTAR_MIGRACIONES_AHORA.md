# 🏗️ EJECUTAR MIGRACIONES AHORA - INSTRUCCIONES DIRECTAS

## ⚡ MÉTODO RÁPIDO (Recomendado)

### Opción 1: Ver SQL para Copiar y Pegar

```bash
npm run migrations:show
```

Este comando muestra todo el SQL que necesitás copiar y pegar en Supabase Dashboard.

### Opción 2: Ejecutar Directamente (si tenés Node.js configurado)

```bash
npm run migrations:direct
```

---

## 📋 EJECUTAR MANUALMENTE EN SUPABASE

### Paso 1: Abrir Supabase Dashboard

1. Ir a: https://app.supabase.com
2. Iniciar sesión
3. Seleccionar tu proyecto: `phcfmhxlixdogveondji`

### Paso 2: Abrir SQL Editor

1. En el menú lateral, click en **"SQL Editor"**
2. Click en **"New query"** (botón verde)

### Paso 3: Ejecutar Migración 002

1. Abrir archivo: `supabase/migrations/002_frontier_firm_schema.sql`
2. **Copiar TODO el contenido**
3. **Pegar** en SQL Editor
4. Click en **"Run"** (o `Ctrl+Enter`)
5. Verificar que aparezca **"Success"**

**Esto crea 6 tablas críticas**.

### Paso 4: Ejecutar Migración 003

1. Abrir archivo: `supabase/migrations/003_frontier_firm_functions.sql`
2. **Copiar TODO el contenido**
3. **Pegar** en SQL Editor (nueva query)
4. Click en **"Run"**
5. Verificar **"Success"**

**Esto crea 3 funciones RPC y triggers**.

### Paso 5: Ejecutar Migración 004

1. Abrir archivo: `supabase/migrations/004_add_segmentation.sql`
2. **Copiar TODO el contenido**
3. **Pegar** en SQL Editor (nueva query)
4. Click en **"Run"**
5. Verificar **"Success"**

**Esto agrega campo `segmento` a `clients`**.

---

## ✅ VERIFICAR QUE FUNCIONÓ

Ejecutar en SQL Editor:

```sql
-- Verificar tablas
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN (
    'real_time_metrics',
    'handoff_requests',
    'roi_tracking',
    'ai_closed_sales',
    'anomalies_detected',
    'autonomous_construction_log'
  )
ORDER BY table_name;
```

**Debe mostrar 6 filas**.

```sql
-- Verificar funciones
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_schema = 'public' 
  AND routine_name IN (
    'update_roi_on_sale',
    'update_roi_on_lead',
    'get_aggregated_metrics'
  )
ORDER BY routine_name;
```

**Debe mostrar 3 filas**.

```sql
-- Verificar campo segmento
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'clients' 
  AND column_name = 'segmento';
```

**Debe mostrar 1 fila**.

---

## 🎉 DESPUÉS DE EJECUTAR

Una vez ejecutadas las 3 migraciones:

1. **Sistema A2A Activo** ✅
2. **ROI en Tiempo Real** ✅
3. **Hand-offs Automáticos** ✅
4. **Segmentación de Leads** ✅
5. **Webhooks Escuchando** ✅

**El sistema estará operativo automáticamente.** 🚀

---

## 📊 PRÓXIMOS PASOS

```bash
# 1. Ejecutar directivas del arquitecto
npm run architect:execute

# 2. Ver dashboard
npm run dev
# Luego: http://localhost:3000/dashboard
```

---

**Ejecutá las migraciones en Supabase Dashboard ahora. El sistema estará operativo en minutos.** 🚀












