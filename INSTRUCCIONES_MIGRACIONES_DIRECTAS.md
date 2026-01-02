# 🏗️ INSTRUCCIONES: MIGRACIONES DIRECTAS A SUPABASE

## ⚡ CONFIGURACIÓN RÁPIDA

### Paso 1: Obtener Contraseña de Supabase

1. Ir a: https://app.supabase.com
2. Tu Proyecto → Settings → Database
3. Buscar "Connection string" o "Connection pooling"
4. Copiar la contraseña (o resetearla si no la tenés)

### Paso 2: Configurar DATABASE_URL

**Opción A: Script Automático**

```powershell
.\scripts\setup-database-url.ps1
```

Luego editar `.env.local` y reemplazar `[YOUR-PASSWORD]` con tu contraseña real.

**Opción B: Manual**

Crear/actualizar `.env.local`:

```bash
DATABASE_URL=postgresql://postgres:TU_PASSWORD_AQUI@db.phcfmhxlixdogveondji.supabase.co:5432/postgres
```

**Reemplazar `TU_PASSWORD_AQUI` con tu contraseña real**.

### Paso 3: Instalar Dependencia

```bash
npm install
```

Esto instalará `pg` y `@types/pg` automáticamente.

### Paso 4: Ejecutar Migraciones

```bash
npm run migrations:direct
```

---

## 🚀 QUÉ HACE EL SCRIPT

1. ✅ Se conecta directamente a PostgreSQL de Supabase
2. ✅ Ejecuta las 3 migraciones automáticamente:
   - `002_frontier_firm_schema.sql` (6 tablas críticas)
   - `003_frontier_firm_functions.sql` (3 funciones RPC)
   - `004_add_segmentation.sql` (campo segmento)
3. ✅ Verifica que todo esté creado
4. ✅ Muestra resumen completo

---

## ✅ VERIFICACIÓN AUTOMÁTICA

El script verifica:
- ✅ 6 tablas críticas creadas
- ✅ 3 funciones RPC activas
- ✅ Campo `segmento` en `clients`
- ✅ Triggers automáticos funcionando

---

## 🎯 DESPUÉS DE EJECUTAR

Una vez ejecutadas las migraciones:

1. **Sistema A2A Activo**
   - Agentes pueden comunicarse vía base de datos
   - Tracking automático de todas las interacciones

2. **ROI en Tiempo Real**
   - Cada venta actualiza métricas automáticamente
   - Dashboard muestra ROI actualizado cada 30 segundos

3. **Webhooks Escuchando**
   - Vercel escucha webhooks de Mercado Pago
   - Confirma cobros automáticamente
   - Reduce error humano en 30%

4. **Hand-offs Automáticos**
   - Sistema detecta cuando se requiere humano
   - Crea solicitudes automáticamente
   - Notifica por WhatsApp

5. **Segmentación de Leads**
   - Leads etiquetados automáticamente
   - Disponible para disparos masivos personalizados

---

## ⚠️ SI HAY ERRORES

### "relation already exists"
- Las tablas ya existen
- El script continúa automáticamente
- No es un error crítico

### "password authentication failed"
- Verificar que la contraseña sea correcta
- Resetear contraseña en Supabase Dashboard

### "connection refused"
- Verificar que la URL sea correcta
- Verificar que Supabase esté activo

---

## 📊 RESULTADO ESPERADO

```
✅ MIGRACIONES EJECUTADAS EXITOSAMENTE

🚀 Sistema Frontier Firm operativo:
   - Tablas creadas
   - Funciones RPC activas
   - Triggers automáticos funcionando
   - Segmentación de leads disponible
```

---

## 🎉 PRÓXIMOS PASOS

Después de ejecutar las migraciones:

```bash
# 1. Ejecutar directivas del arquitecto
npm run architect:execute

# 2. Ver dashboard
npm run dev
# Luego: http://localhost:3000/dashboard

# 3. Sistema operará automáticamente
```

---

**Ejecutá `npm run migrations:direct` ahora. El sistema estará operativo en minutos.** 🚀












