# 🚀 Ejecutar Agentes - Guía Paso a Paso

## ⚠️ IMPORTANTE: Nueva Terminal Requerida

**Node.js de Microsoft Store requiere una nueva terminal de PowerShell** para que el PATH se actualice correctamente.

---

## 📋 Pasos a Seguir

### Paso 1: Abrir Nueva Terminal

1. **Cierra esta terminal** (si estás aquí)
2. **Abre una nueva terminal de PowerShell**:
   - Presiona `Win + X`
   - Selecciona "Windows PowerShell" o "Terminal"
   - O busca "PowerShell" en el menú inicio

### Paso 2: Navegar al Proyecto

```powershell
cd "C:\Users\Exequiel rogers\Desktop\ROGERS IA"
```

### Paso 3: Verificar Node.js

```powershell
node --version
npm --version
```

**Si funciona**, verás algo como:
```
v20.x.x
10.x.x
```

**Si no funciona**, Node.js no está en el PATH. Opciones:
- Reinicia la computadora
- O instala Node.js desde nodejs.org

### Paso 4: Instalar Dependencias

```powershell
npm install
```

Esto instalará todas las dependencias necesarias (puede tomar 1-2 minutos).

### Paso 5: Ejecutar Construcción Completa

```powershell
npm run construction
```

Esto ejecutará:
- ✅ 5 Fases de construcción
- ✅ 17 Tareas con agentes
- ✅ Validación BMAD
- ✅ Reportes detallados

**Tiempo estimado**: 12-17 minutos

### Paso 6: Ejecutar Demo de Agentes

```powershell
npm run demo
```

Esto mostrará:
- ✅ Agente Operador (WhatsApp)
- ✅ Agente Tesorero (Mercado Pago)
- ✅ Agente Fiscal (Compliance)
- ✅ n8n Orquestador

**Tiempo estimado**: 2-3 minutos

### Paso 7: Iniciar Servidor (Nueva Terminal)

Abre **otra terminal nueva** y ejecuta:

```powershell
cd "C:\Users\Exequiel rogers\Desktop\ROGERS IA"
npm run dev
```

Luego abre en el navegador:
- **Dashboard**: http://localhost:3000/dashboard
- **Build**: http://localhost:3000/dashboard/build
- **Demo**: http://localhost:3000/dashboard/demo
- **Status**: http://localhost:3000/dashboard/status

---

## 🎯 Script Automático

Si prefieres ejecutar todo automáticamente, usa:

```powershell
.\activar-agentes.ps1
```

Este script hace los pasos 3-6 automáticamente.

---

## ✅ Checklist

- [ ] Nueva terminal abierta
- [ ] Node.js verificado (`node --version`)
- [ ] Dependencias instaladas (`npm install`)
- [ ] Construcción ejecutada (`npm run construction`)
- [ ] Demo ejecutada (`npm run demo`)
- [ ] Servidor iniciado (`npm run dev`)

---

## 🔧 Solución de Problemas

### Node.js no encontrado

1. **Reinicia la computadora** (actualiza PATH)
2. O instala Node.js desde: https://nodejs.org/
3. Verifica con: `node --version`

### Error en npm install

```powershell
# Limpiar cache
npm cache clean --force

# Reinstalar
npm install
```

### Puerto 3000 ocupado

```powershell
# Ver qué usa el puerto
netstat -ano | findstr :3000

# O cambiar puerto en package.json
# Agregar: "dev": "next dev -p 3001"
```

---

## 📊 Resultados Esperados

### Construcción Completa
```
✅ Tareas completadas: 17/17
❌ Errores: 0
📏 BMAD Compliant: 17/17
⏱️  Tiempo total: ~15 minutos
📈 Tasa de éxito: 100%
```

### Demo de Agentes
```
✅ Agente Operador: COMPLETADO
✅ Agente Tesorero: COMPLETADO
✅ Agente Fiscal: COMPLETADO
✅ n8n Orquestador: COMPLETADO
```

---

**¡Listo para activar los agentes!** 🚀














