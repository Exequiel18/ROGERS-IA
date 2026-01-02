# 🚀 EJECUTAR MIGRACIÓN 005 - EXPANSIÓN AUTÓNOMA

## 📋 INSTRUCCIONES PASO A PASO

### Paso 1: Abrir Supabase SQL Editor

1. Ir a: https://supabase.com/dashboard
2. Seleccionar tu proyecto: `phcfmhxlixdogveondji`
3. Ir a: **SQL Editor** (menú lateral izquierdo)
4. Click en: **New Query**

### Paso 2: Copiar Migración

1. Abrir archivo: `supabase/migrations/005_expansion_autonoma.sql`
2. Copiar **TODO** el contenido del archivo
3. Pegar en el SQL Editor de Supabase

### Paso 3: Ejecutar Migración

1. Click en **Run** (o presionar `Ctrl + Enter`)
2. Esperar a que se ejecute (debería tomar unos segundos)
3. Verificar que no haya errores

### Paso 4: Verificar que se Crearon las Tablas

Ejecutar este query para verificar:

```sql
-- Verificar tablas creadas
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN (
    'referral_badges',
    'focus_sprints',
    'brain_capacity_metrics',
    'interruption_batch'
  )
ORDER BY table_name;
```

**Deberías ver 4 tablas listadas.**

### Paso 5: Verificar Triggers

Ejecutar este query:

```sql
-- Verificar triggers creados
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table
FROM information_schema.triggers
WHERE event_object_table = 'focus_sprints'
ORDER BY trigger_name;
```

**Deberías ver 2 triggers**:
- `trg_badge_cerebro_hierro`
- `trg_actualizar_capacidad_cerebral`

### Paso 6: Verificar Funciones RPC

Ejecutar este query:

```sql
-- Verificar funciones creadas
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN (
    'calcular_capacidad_cerebral',
    'obtener_interrupciones_batchadas'
  )
ORDER BY routine_name;
```

**Deberías ver 2 funciones**.

---

## ✅ VERIFICACIÓN FINAL

Si todos los queries anteriores muestran las tablas, triggers y funciones esperadas, **la migración se ejecutó correctamente**.

---

## 🎯 PRÓXIMOS PASOS DESPUÉS DE LA MIGRACIÓN

1. **Reiniciar el servidor** (si está corriendo):
   ```powershell
   # Detener servidor (Ctrl+C)
   npm run dev
   ```

2. **Probar Focus Sprint**:
   - Ir a dashboard
   - Iniciar un Focus Sprint
   - Completarlo
   - Verificar que se actualicen métricas

3. **Probar Badge Primera Victoria**:
   - Generar un link de pago
   - Aprobar el pago (webhook)
   - Verificar que se genere badge en `referral_badges`

---

## 🔍 TROUBLESHOOTING

### Error: "table already exists"

**Solución**: Las tablas ya existen. Esto es OK, la migración usa `CREATE TABLE IF NOT EXISTS`.

### Error: "function already exists"

**Solución**: Las funciones ya existen. Esto es OK, la migración usa `CREATE OR REPLACE FUNCTION`.

### Error: "trigger already exists"

**Solución**: Eliminar triggers existentes primero:
```sql
DROP TRIGGER IF EXISTS trg_badge_cerebro_hierro ON focus_sprints;
DROP TRIGGER IF EXISTS trg_actualizar_capacidad_cerebral ON focus_sprints;
```

Luego volver a ejecutar la migración.

---

## 📝 NOTAS

- La migración es **idempotente** (puede ejecutarse múltiples veces sin problemas)
- Usa `IF NOT EXISTS` y `CREATE OR REPLACE` para evitar errores
- Los triggers se crean automáticamente con las funciones

---

**Una vez ejecutada la migración, el sistema tendrá memoria real y viralidad mecánica completa. 🚀**








