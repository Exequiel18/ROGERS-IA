# Ejemplo de Uso: POST /api/agents/execute

## Opción 1: Usando cURL

```bash
curl -X POST http://localhost:3000/api/agents/execute \
  -H "Content-Type: application/json" \
  -d '{
    "tasks": [
      {
        "id": "task-1",
        "agentRole": "architect",
        "description": "Validar estructura del proyecto",
        "priority": "high",
        "metadata": {
          "action": "validate"
        }
      },
      {
        "id": "task-2",
        "agentRole": "developer",
        "description": "Verificar conexión con Supabase",
        "priority": "high",
        "dependencies": ["task-1"],
        "metadata": {
          "action": "connect-supabase"
        }
      }
    ]
  }'
```

## Opción 2: Usando fetch (JavaScript/TypeScript)

```typescript
const response = await fetch('http://localhost:3000/api/agents/execute', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    tasks: [
      {
        id: 'task-1',
        agentRole: 'architect',
        description: 'Validar estructura del proyecto',
        priority: 'high',
        metadata: {
          action: 'validate',
        },
      },
      {
        id: 'task-2',
        agentRole: 'developer',
        description: 'Verificar conexión con Supabase',
        priority: 'high',
        dependencies: ['task-1'],
        metadata: {
          action: 'connect-supabase',
        },
      },
    ],
  }),
})

const result = await response.json()
console.log('Reporte:', result.report)
console.log('Resultados:', result.results)
```

## Opción 3: Usando el Script de Prueba

```bash
# Primero, instalar tsx si no está instalado
npm install -D tsx

# Luego ejecutar el script
npm run test:execute
```

## Opción 4: Desde el Navegador (DevTools)

Abre la consola del navegador en `http://localhost:3000` y ejecuta:

```javascript
fetch('/api/agents/execute', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    tasks: [
      {
        id: 'browser-test',
        agentRole: 'architect',
        description: 'Test desde navegador',
        priority: 'high',
      }
    ]
  })
})
  .then(r => r.json())
  .then(console.log)
```

## Respuesta Esperada

```json
{
  "success": true,
  "report": {
    "totalTasks": 2,
    "completed": 2,
    "errors": 0,
    "bmadCompliant": 2
  },
  "results": [
    {
      "taskId": "task-1",
      "agentRole": "architect",
      "status": "completed",
      "bmadCompliant": true,
      "output": {
        "message": "Tarea de arquitectura completada"
      }
    },
    {
      "taskId": "task-2",
      "agentRole": "developer",
      "status": "completed",
      "bmadCompliant": true,
      "output": {
        "message": "Supabase conectado correctamente"
      }
    }
  ]
}
```

## Ejemplo Completo: Construcción de Feature

```json
{
  "tasks": [
    {
      "id": "create-component",
      "agentRole": "developer",
      "description": "Crear componente CheckoutForm",
      "priority": "high",
      "metadata": {
        "componentName": "CheckoutForm",
        "componentType": "client
      }
    },
    {
      "id": "create-api-route",
      "agentRole": "developer",
      "description": "Crear API route para checkout",
      "priority": "high",
      "dependencies": ["create-component"],
      "metadata": {
        "routePath": "checkout/process",
        "method": "POST"
      }
    },
    {
      "id": "generate-payment-link",
      "agentRole": "treasurer",
      "description": "Generar link de pago",
      "priority": "high",
      "dependencies": ["create-api-route"],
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














