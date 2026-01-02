# 🏗️ EJECUTAR MIGRACIONES - FRONTIER FIRM
## Cimientos de Persistencia para A2A (Agent-to-Agent)

> **"Una vez que ajustás la hora y le ponés la pila, el mecanismo interno mueve todas las piezas automáticamente"**

---

## 🎯 IMPORTANCIA DE LAS MIGRACIONES

Las migraciones **002** y **003** no son simples scripts. Son el esquema de datos que permite:

1. **Interacción A2A**: Los agentes pueden comunicarse entre sí a través de la base de datos
2. **Tracking de ROI**: Cálculo automático en tiempo real
3. **Hand-offs Automáticos**: Detección y traspaso a humano
4. **Escalabilidad**: Sistema no volátil que persiste todo

---

## 📋 MIGRACIONES A EJECUTAR

### 002_frontier_firm_schema.sql
**Establece las tablas para**:
- ✅ Capturar leads de Instagram
- ✅ Estados de conversación en WhatsApp
- ✅ Registros transaccionales de Mercado Pago
- ✅ Métricas en tiempo real
- ✅ Hand-offs y anomalías

### 003_frontier_firm_functions.sql
**Programa los disparadores (triggers) que**:
- ✅ Calculan ROI en tiempo real
- ✅ Actualizan métricas automáticamente
- ✅ Detectan anomalías
- ✅ Permiten escalabilidad sin volatilidad

---

## 🚀 CÓMO EJECUTAR

### Opción 1: Supabase Dashboard (Recomendado)

1. **Ir a Supabase Dashboard**
   - https://app.supabase.com
   - Seleccionar tu proyecto

2. **Abrir SQL Editor**
   - Menú lateral → SQL Editor
   - Click en "New query"

3. **Ejecutar 002_frontier_firm_schema.sql**
   - Copiar contenido del archivo
   - Pegar en SQL Editor
   - Click en "Run" o `Ctrl+Enter`
   - Verificar que no haya errores

4. **Ejecutar 003_frontier_firm_functions.sql**
   - Repetir proceso
   - Verificar que funciones se crearon

### Opción 2: Script de Verificación

```bash
# Verificar estado actual
npm run verify:frontier

# Ver instrucciones de migración
npm run migrations:execute
```

---

## ✅ VERIFICACIÓN

### 1. Verificar Tablas Creadas

```sql
-- En Supabase SQL Editor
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
  );
```

**Debe mostrar 6 tablas**.

### 2. Verificar Funciones RPC

```sql
-- Verificar funciones
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_schema = 'public' 
  AND routine_name IN (
    'update_roi_on_sale',
    'update_roi_on_lead',
    'get_aggregated_metrics'
  );
```

**Debe mostrar 3 funciones**.

### 3. Script Automático

```bash
npm run verify:frontier
```

Este script verifica:
- ✅ Todas las tablas críticas
- ✅ Funciones RPC
- ✅ Variables de entorno
- ✅ Estado del sistema

---

## 🔄 QUÉ SUCEDE DESPUÉS

Una vez ejecutadas las migraciones:

1. **Sistema Listo para A2A**
   - Los agentes pueden comunicarse vía base de datos
   - Tracking automático de todas las interacciones

2. **ROI en Tiempo Real**
   - Cada venta actualiza métricas automáticamente
   - Dashboard muestra ROI actualizado cada 30 segundos

3. **Hand-offs Automáticos**
   - Sistema detecta cuando se requiere humano
   - Crea solicitudes automáticamente
   - Notifica por WhatsApp

4. **Webhooks Activos**
   - Vercel escucha webhooks de Mercado Pago
   - Confirma cobros automáticamente
   - Reduce error humano en 30%

5. **Construcción Autónoma**
   - Agentes detectan componentes faltantes
   - Los construyen automáticamente
   - Solo piden credenciales cuando es necesario

---

## 🎯 RESULTADO ESPERADO

**Sistema Operativo como Reloj Inteligente** ✅

- ✅ Esquema de datos establecido
- ✅ Triggers calculando ROI automáticamente
- ✅ Hand-offs funcionando
- ✅ Webhooks escuchando
- ✅ Agentes operando 24/7

**El mecanismo interno mueve todas las piezas automáticamente.**

---

## ⚠️ SI HAY ERRORES

### Error: "relation already exists"
- Las tablas ya existen
- Verificar que estén correctas
- Si es necesario, usar `DROP TABLE` y recrear

### Error: "function already exists"
- Las funciones ya existen
- Usar `CREATE OR REPLACE FUNCTION` si es necesario

### Error: "permission denied"
- Verificar que estés usando Service Role Key
- O ejecutar como superuser en Supabase

---

## 📊 DASHBOARD

Una vez ejecutadas las migraciones:

```bash
# Ver dashboard
http://localhost:3000/dashboard
```

**Muestra**:
- ROI en tiempo real
- Ventas cerradas
- Hand-offs pendientes
- Métricas actualizadas automáticamente

---

**Ejecutá las migraciones ahora. El sistema comenzará a operar automáticamente.** 🚀












