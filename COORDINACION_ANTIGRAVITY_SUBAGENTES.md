# 🤝 COORDINACIÓN: Cursor ↔ Antigravity Sub-Agentes

## 🎯 OBJETIVO

Combinar fuerzas con los **3 sub-agentes de Antigravity** para mejorar ROGERS IA, aprovechando que Antigravity tiene acceso a Google para búsquedas y validaciones.

---

## 🤖 AGENTES DISPONIBLES

### **1. Wizard Fiscal** 💰
- **Rol**: Especialista en compliance fiscal y protección de ROI
- **Capacidades**:
  - Validar comisión Mercado Pago (3.5%)
  - Verificar compliance AFIP/ARCA
  - Proteger margen de ganancia
  - Detectar cálculos incorrectos de ROI

### **2. Vigilante UX** 🎨
- **Rol**: Especialista en accesibilidad y experiencia de usuario
- **Capacidades**:
  - Validar botones accesibles (56dp mínimo)
  - Detectar uso de negro puro (#000000)
  - Verificar TTFV < 3 minutos
  - Optimizar formularios y wizards

### **3. Guardián Arquitectura** 🏗️
- **Rol**: Especialista en arquitectura BMAD y modularidad
- **Capacidades**:
  - Validar límite de 500 líneas por archivo
  - Verificar estructura /src
  - Detectar exceso de "any"
  - Fracturar archivos grandes

---

## 🔄 TAREAS DE COORDINACIÓN

### **Tarea 1: Corrección del Nodo RAG** ✅ COMPLETADA

**Estado**: ✅ Corregido en `docs/n8n-workflows/antigravity-supervisor-enhanced.json`

**Cambios realizados**:
- Método cambiado de `POST` a `GET`
- URL cambiada de `/rest/v1/rpc/match_knowledge_base` a `/rest/v1/knowledge_base`
- Query Parameters configurados correctamente
- Body eliminado (ya no se usa con GET)

**Próximo paso**: Importar workflow corregido en n8n

---

### **Tarea 2: Coordinación con Sub-Agentes**

#### **Mensaje para Wizard Fiscal**:
```
Hola Wizard Fiscal 👋

Acabo de corregir el nodo RAG en n8n que estaba devolviendo 404. 
Ahora consulta directamente la tabla knowledge_base.

¿Puedes ayudarme a:
1. Validar que las reglas fiscales estén correctamente cargadas en Supabase?
2. Verificar que el cálculo de comisión Mercado Pago (3.5%) esté implementado correctamente en el código?
3. Buscar en Google las últimas normativas AFIP/ARCA para Argentina 2025?

Gracias por tu colaboración! 💰
```

#### **Mensaje para Vigilante UX**:
```
Hola Vigilante UX 👋

Necesito tu ayuda para:
1. Verificar que todos los botones en la app tengan tamaño mínimo de 56dp (h-14 en Tailwind)
2. Confirmar que no haya uso de negro puro (#000000) - debe ser #121212
3. Validar que el TTFV del onboarding sea < 3 minutos
4. Buscar en Google las mejores prácticas de UX para apps de facturación móvil en 2025

¿Puedes revisar el código y darme feedback? 🎨
```

#### **Mensaje para Guardián Arquitectura**:
```
Hola Guardián Arquitectura 👋

Necesito tu supervisión para:
1. Verificar que ningún archivo supere las 500 líneas
2. Confirmar que toda la estructura esté dentro de /src
3. Detectar archivos que necesiten fracturarse en submódulos
4. Validar que no haya exceso de tipos "any" en TypeScript

¿Puedes hacer un análisis completo del proyecto? 🏗️
```

---

## 🚀 CÓMO ENVIAR MENSAJES

### **Opción 1: Desde Terminal (cuando servidor esté activo)**

```bash
# Compartir idea con todos los agentes
npm run antigravity:collaborate idea "Corregir nodo RAG y coordinar mejoras"

# Preguntar a Wizard Fiscal
npm run antigravity:collaborate ask wizard_fiscal "¿Puedes validar las reglas fiscales en Supabase?"

# Preguntar a Vigilante UX
npm run antigravity:collaborate ask vigilante_ux "¿Puedes revisar accesibilidad de botones?"

# Preguntar a Guardián Arquitectura
npm run antigravity:collaborate ask guardian_arquitectura "¿Puedes analizar estructura del proyecto?"

# Ver mensajes
npm run antigravity:collaborate messages
```

### **Opción 2: Desde Código TypeScript**

```typescript
import { getAntigravityCommunicationClient } from '@/lib/antigravity/communication-client'

const client = getAntigravityCommunicationClient()

// Compartir idea
await client.shareIdea('Corregir nodo RAG y coordinar mejoras', {
  task: 'correccion_nodo_rag',
  status: 'completada'
})

// Preguntar a agente específico
await client.askAgent('wizard_fiscal', '¿Puedes validar las reglas fiscales?', {
  context: 'validacion_supabase'
})

// Consultar mensajes
const messages = await client.getMessages('wizard_fiscal', 10)
```

### **Opción 3: Directamente desde Cursor (Yo)**

Puedo usar el cliente directamente para enviar mensajes cuando el servidor esté activo.

---

## 📋 CHECKLIST DE COORDINACIÓN

- [x] Corrección del nodo RAG completada
- [ ] Servidor Next.js activo (`npm run dev`)
- [ ] Mensaje enviado a Wizard Fiscal
- [ ] Mensaje enviado a Vigilante UX
- [ ] Mensaje enviado a Guardián Arquitectura
- [ ] Respuestas recibidas de los agentes
- [ ] Acciones coordinadas implementadas

---

## 🎯 PRÓXIMOS PASOS

1. **Activar servidor**: `npm run dev` (si no está activo)
2. **Enviar mensajes** a los 3 sub-agentes usando los comandos arriba
3. **Esperar respuestas** y coordinar acciones
4. **Implementar mejoras** sugeridas por los agentes
5. **Validar** que todo funcione correctamente

---

## 💡 VENTAJAS DE LA COORDINACIÓN

✅ **Wizard Fiscal** puede buscar en Google normativas actualizadas de AFIP/ARCA  
✅ **Vigilante UX** puede validar mejores prácticas de UX 2025  
✅ **Guardián Arquitectura** puede analizar toda la estructura del proyecto  
✅ **Cursor (Yo)** puede implementar las mejoras sugeridas  
✅ **Antigravity** coordina todo el proceso

**¡Juntos somos más fuertes!** 🚀



