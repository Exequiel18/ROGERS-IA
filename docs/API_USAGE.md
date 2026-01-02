# Guía de Uso de APIs - Sistema Multi-Agente

## Endpoints Disponibles

### 1. POST /api/agents/execute

Ejecuta tareas específicas de agentes.

**Request:**
```json
{
  "tasks": [
    {
      "id": "task-1",
      "agentRole": "developer",
      "description": "Crear componente Dashboard",
      "priority": "high",
      "metadata": {
        "componentName": "Dashboard"
      }
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "report": {
    "totalTasks": 1,
    "completed": 1,
    "errors": 0,
    "bmadCompliant": 1
  },
  "results": [...]
}
```

**Ejemplo con cURL:**
```bash
curl -X POST http://localhost:3000/api/agents/execute \
  -H "Content-Type: application/json" \
  -d '{
    "tasks": [
      {
        "id": "test-1",
        "agentRole": "architect",
        "description": "Validar estructura",
        "priority": "high"
      }
    ]
  }'
```

**Ejemplo con fetch (JavaScript):**
```javascript
const response = await fetch('http://localhost:3000/api/agents/execute', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    tasks: [
      {
        id: 'task-1',
        agentRole: 'developer',
        description: 'Crear componente',
        priority: 'high',
        metadata: { componentName: 'MyComponent' }
      }
    ]
  })
})

const result = await response.json()
console.log(result)
```

---

### 2. POST /api/agents/construction

Ejecuta el plan completo de construcción (17 tareas).

**Request:**
```json
{}
```

**Response:**
```json
{
  "success": true,
  "message": "Construcción completada",
  "report": {
    "totalTasks": 17,
    "completed": 17,
    "errors": 0,
    "bmadCompliant": 17
  },
  "analysis": {
    "phase1": [...],
    "phase2": [...],
    "phase3": [...],
    "phase4": [...]
  },
  "summary": {
    "totalTasks": 17,
    "completed": 17,
    "errors": 0,
    "bmadCompliant": 17,
    "successRate": "100%"
  }
}
```

**Ejemplo con cURL:**
```bash
curl -X POST http://localhost:3000/api/agents/construction
```

**Ejemplo con fetch:**
```javascript
const response = await fetch('http://localhost:3000/api/agents/construction', {
  method: 'POST'
})

const result = await response.json()
console.log(result)
```

---

### 3. GET /api/agents/construction

Obtiene el estado actual del sistema de construcción.

**Response:**
```json
{
  "status": "ready",
  "agentsAvailable": ["architect", "developer", "compliance", "treasurer", "marketing"],
  "tasksInQueue": 0,
  "resultsCount": 0,
  "currentTask": null
}
```

**Ejemplo:**
```bash
curl http://localhost:3000/api/agents/construction
```

---

## Scripts de Prueba

### Ejecutar construcción completa
```bash
npx tsx scripts/test-agents-api.ts
```

### Ejecutar tareas específicas
```bash
npx tsx scripts/test-execute-api.ts
```

---

## Tipos de Agentes Disponibles

- `architect` - The Lead (Orquesta y valida BMAD)
- `developer` - The Builder (Código Next.js)
- `compliance` - The AFIP/ARCA Officer (Cumplimiento fiscal)
- `treasurer` - The Treasurer (Mercado Pago)
- `marketing` - The Hologram Voice (Contenido)

---

## Prioridades

- `high` - Tarea crítica, ejecutar primero
- `medium` - Tarea importante
- `low` - Tarea opcional

---

## Dependencias

Las tareas pueden tener dependencias usando el campo `dependencies`:

```json
{
  "id": "task-2",
  "dependencies": ["task-1"],  // Se ejecuta después de task-1
  ...
}
```

El orquestador ordena automáticamente las tareas respetando dependencias.

---

## Ejemplos Completos

### Ejemplo 1: Crear componente y generar pago

```json
{
  "tasks": [
    {
      "id": "create-component",
      "agentRole": "developer",
      "description": "Crear componente Checkout",
      "priority": "high",
      "metadata": {
        "componentName": "Checkout",
        "componentType": "client"
      }
    },
    {
      "id": "generate-payment",
      "agentRole": "treasurer",
      "description": "Generar link de pago",
      "priority": "high",
      "dependencies": ["create-component"],
      "metadata": {
        "userId": "user-123",
        "clientId": "client-456",
        "monto": 10000,
        "tipo": "seña"
      }
    }
  ]
}
```

### Ejemplo 2: Validar cumplimiento fiscal

```json
{
  "tasks": [
    {
      "id": "validate-compliance",
      "agentRole": "compliance",
      "description": "Validar cumplimiento AFIP/ARCA",
      "priority": "high",
      "metadata": {
        "userId": "user-123"
      }
    }
  ]
}
```

### Ejemplo 3: Generar contenido de marketing

```json
{
  "tasks": [
    {
      "id": "generate-youtube-script",
      "agentRole": "marketing",
      "description": "Generar guión para YouTube",
      "priority": "medium",
      "metadata": {
        "platform": "youtube",
        "topic": "tecnologia_argentina",
        "duration": 120
      }
    }
  ]
}
```

---

## Manejo de Errores

Si una tarea falla, el sistema:
1. Registra el error en el resultado
2. Continúa con las siguientes tareas
3. Incluye el error en el reporte final

**Ejemplo de respuesta con error:**
```json
{
  "success": true,
  "report": {
    "totalTasks": 2,
    "completed": 1,
    "errors": 1,
    "bmadCompliant": 1
  },
  "results": [
    {
      "taskId": "task-1",
      "status": "completed",
      ...
    },
    {
      "taskId": "task-2",
      "status": "error",
      "error": "Error message here"
    }
  ]
}
```

---

## Validación BMAD

Cada archivo creado se valida automáticamente:
- ✅ Si tiene ≤ 500 líneas: Aprobado
- ⚠️ Si tiene > 400 líneas: Warning
- ❌ Si tiene > 500 líneas: Error (se intenta fracturar)

El campo `bmadCompliant` en el resultado indica si pasó la validación.

---

**Última actualización**: 2024














