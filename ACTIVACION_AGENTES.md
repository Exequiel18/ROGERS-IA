# 🚀 Activación de Agentes - ROGERS IA

## Estado Actual

✅ **Endpoint de búsqueda creado**: `/api/system/lookup`  
⏳ **Servidor**: Requiere Node.js en PATH  
⏳ **Construcción**: Lista para ejecutar  
⏳ **Demo**: Lista para ejecutar  

---

## 📋 Pasos para Activar los Agentes

### ⚠️ IMPORTANTE: Node.js de Microsoft Store

Si tienes Node.js instalado por Microsoft Store, **abre una nueva terminal de PowerShell** para que el PATH se actualice correctamente.

### 1. Verificar Node.js

Abre una **nueva terminal de PowerShell** y ejecuta:
```powershell
node --version
npm --version
```

Si no están disponibles, cierra y abre una nueva terminal.

### 2. Opción Rápida: Script Automático (Recomendado)

He creado un script que hace todo automáticamente:

```powershell
.\activar-agentes.ps1
```

Este script:
- ✅ Verifica Node.js
- ✅ Instala dependencias si es necesario
- ✅ Ejecuta construcción completa
- ✅ Ejecuta demo de agentes

### 3. Iniciar Servidor (Opción A)

```powershell
.\iniciar-servidor.ps1
```

O manualmente:
```powershell
npm run dev
```

Luego abre en el navegador:
- **Dashboard Build**: http://localhost:3000/dashboard/build
- **Dashboard Demo**: http://localhost:3000/dashboard/demo

### 4. Ejecutar Scripts Manualmente (Opción B)

#### Construcción Completa:
```powershell
npm run construction
```

#### Demo de Agentes:
```powershell
npm run demo
```

---

## 🎯 Endpoints Disponibles

### Construcción Completa
```bash
POST http://localhost:3000/api/agents/construction
```

### Ejecutar Tareas Específicas
```bash
POST http://localhost:3000/api/agents/execute
Body: { "tasks": [...] }
```

### Demo de Agentes
```bash
POST http://localhost:3000/api/demo/agents
```

### Buscar Request ID
```bash
GET http://localhost:3000/api/system/lookup?id=<uuid>
```

---

## 📊 Qué Hacen los Agentes

### 1. Construcción Completa (`/api/agents/construction`)
- Ejecuta el plan completo de construcción
- 5 fases con 17 tareas
- Valida BMAD compliance
- Genera reportes detallados

### 2. Demo de Agentes (`/api/demo/agents`)
- Simula flujo completo de WhatsApp
- Genera link de pago con Mercado Pago
- Envía alertas de compliance
- Muestra orquestación con n8n

---

## ✅ Checklist de Activación

- [ ] Node.js instalado y en PATH
- [ ] Dependencias instaladas (`npm install`)
- [ ] Variables de entorno configuradas (`.env.local`)
- [ ] Servidor iniciado (`npm run dev`)
- [ ] Construcción ejecutada (`npm run construction`)
- [ ] Demo ejecutada (`npm run demo`)

---

## 🔧 Solución de Problemas

### Node.js no encontrado
1. Instala Node.js desde nodejs.org
2. Reinicia PowerShell
3. Verifica con `node --version`

### Servidor no inicia
1. Verifica que el puerto 3000 esté libre
2. Revisa errores en la consola
3. Verifica variables de entorno

### Scripts no ejecutan
1. Verifica que `tsx` esté instalado: `npm install -g tsx`
2. O usa: `npx tsx scripts/run-construction.ts`

---

**Generado**: 2024  
**Sistema**: ROGERS IA

