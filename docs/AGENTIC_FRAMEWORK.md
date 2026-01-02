# Framework Multi-Agente - ROGERS IA
## El Ejército de Albañiles Digitales (Autopilot Mode)

> **"No queremos un solo bot, sino una cuadrilla de agentes autónomos donde cada uno se especialice en una tarea crítica."**

Este documento explica el sistema multi-agente que permite construir ROGERS IA de forma autónoma en modo 95/5.

---

## 🎯 Filosofía Agentic

### De Copilot a Autopilot
- **Copilot**: La IA sugiere, tú decides
- **Autopilot**: La IA ejecuta, tú supervisas

### Los 5 Agentes Especializados

1. **Agente Arquitecto (The Lead)**
   - Orquesta a los demás
   - Valida cumplimiento BMAD
   - Fractura archivos grandes
   - Coordina dependencias

2. **Agente Desarrollador (The Builder)**
   - Escribe código Next.js/TypeScript
   - Conecta Supabase
   - Implementa RAG Engine
   - Crea API Routes y componentes

3. **Agente de Cumplimiento (The AFIP/ARCA Officer)**
   - Valida cumplimiento fiscal
   - Construye Wizard Fiscal
   - Monitorea DFE
   - Genera guías de cumplimiento

4. **Agente de Cobros (The Treasurer)**
   - Genera links de pago Mercado Pago
   - Procesa webhooks
   - Tracking de Unidades de Valor
   - Maneja pagos en ARS

5. **Agente de Marketing (The Hologram Voice)**
   - Genera guiones para videos
   - Crea contenido con Authority Hack
   - Adapta para YouTube/Reels
   - Crea lead magnets

---

## 🏗️ Arquitectura del Framework

```
src/lib/agents/
├── types.ts              # Tipos TypeScript
├── orchestrator.ts        # Orquestador central
├── architect-agent.ts     # The Lead
├── developer-agent.ts     # The Builder
├── compliance-agent.ts    # The AFIP/ARCA Officer
├── treasurer-agent.ts     # The Treasurer
└── marketing-agent.ts     # The Hologram Voice
```

### Flujo de Ejecución

```
Orquestador
    ↓
Agente Arquitecto (valida BMAD, ordena tareas)
    ↓
Agentes Especializados (ejecutan tareas)
    ↓
Resultados (validados y reportados)
```

---

## 🚀 Uso del Framework

### Ejemplo Básico

```typescript
import { getOrchestrator } from '@/lib/agents/orchestrator'
import type { AgentTask } from '@/lib/agents/types'

// Crear orquestador
const orchestrator = getOrchestrator()

// Definir tareas
const tasks: AgentTask[] = [
  {
    id: 'task-1',
    agentRole: 'developer',
    description: 'Crear componente Dashboard',
    priority: 'high',
    metadata: {
      componentName: 'Dashboard',
      componentType: 'client',
    },
  },
  {
    id: 'task-2',
    agentRole: 'treasurer',
    description: 'Generar link de pago',
    priority: 'high',
    dependencies: ['task-1'], // Espera a que task-1 termine
    metadata: {
      userId: 'user-123',
      clientId: 'client-456',
      monto: 10000,
      tipo: 'seña',
    },
  },
]

// Agregar tareas
orchestrator.addTasks(tasks)

// Ejecutar todas las tareas
const results = await orchestrator.executeAll()

// Generar reporte
const report = orchestrator.generateReport()
console.log(report)
```

### Uso vía API

```bash
POST /api/agents/execute
Content-Type: application/json

{
  "tasks": [
    {
      "id": "task-1",
      "agentRole": "developer",
      "description": "Crear componente",
      "priority": "high",
      "metadata": {
        "componentName": "MyComponent"
      }
    }
  ]
}
```

---

## 📋 Validación BMAD Automática

Cada agente valida automáticamente que:
- ✅ Ningún archivo supere 500 líneas
- ✅ Archivos > 400 líneas generen warning
- ✅ Archivos > 500 líneas se fracturen automáticamente

### Ejemplo de Validación

```typescript
const architect = orchestrator.getAgent('architect')
const isValid = architect?.validateBMAD('src/components/MyComponent.tsx', 450)

if (!isValid) {
  // El agente arquitecto fracturará automáticamente
}
```

---

## 🔄 Ordenamiento por Dependencias

El orquestador ordena automáticamente las tareas respetando dependencias:

```typescript
const tasks = [
  {
    id: 'task-2',
    dependencies: ['task-1'], // Se ejecuta después
  },
  {
    id: 'task-1',
    // Se ejecuta primero
  },
]

// El orquestador ejecuta: task-1 → task-2
```

---

## 📊 Reportes de Ejecución

Cada ejecución genera un reporte:

```typescript
{
  totalTasks: 5,
  completed: 4,
  errors: 1,
  bmadCompliant: 4,
  results: [...]
}
```

---

## 🎯 Casos de Uso

### 1. Construcción Inicial del Proyecto

```typescript
const initialTasks: AgentTask[] = [
  {
    id: 'init-1',
    agentRole: 'architect',
    description: 'Validar estructura del proyecto',
    priority: 'high',
  },
  {
    id: 'init-2',
    agentRole: 'developer',
    description: 'Crear estructura base en /src',
    priority: 'high',
    dependencies: ['init-1'],
  },
  {
    id: 'init-3',
    agentRole: 'developer',
    description: 'Conectar Supabase',
    priority: 'high',
    dependencies: ['init-2'],
  },
  {
    id: 'init-4',
    agentRole: 'developer',
    description: 'Implementar RAG Engine',
    priority: 'high',
    dependencies: ['init-3'],
  },
]
```

### 2. Implementación de Feature Completa

```typescript
const featureTasks: AgentTask[] = [
  {
    id: 'feature-1',
    agentRole: 'developer',
    description: 'Crear componente de feature',
    priority: 'high',
  },
  {
    id: 'feature-2',
    agentRole: 'developer',
    description: 'Crear API Route',
    priority: 'high',
    dependencies: ['feature-1'],
  },
  {
    id: 'feature-3',
    agentRole: 'compliance',
    description: 'Validar cumplimiento fiscal',
    priority: 'medium',
    dependencies: ['feature-2'],
  },
]
```

### 3. Generación de Contenido de Marketing

```typescript
const marketingTasks: AgentTask[] = [
  {
    id: 'marketing-1',
    agentRole: 'marketing',
    description: 'Generar guión para YouTube',
    priority: 'medium',
    metadata: {
      platform: 'youtube',
      topic: 'tecnologia_argentina',
      duration: 120,
    },
  },
  {
    id: 'marketing-2',
    agentRole: 'marketing',
    description: 'Crear lead magnet',
    priority: 'high',
    metadata: {
      magnetType: 'link_pago',
    },
  },
]
```

---

## 🔐 Seguridad y Validación

### Validaciones Automáticas

1. **BMAD Compliance**: Cada archivo creado se valida
2. **Dependencias**: Se detectan dependencias circulares
3. **Errores**: Se capturan y reportan automáticamente
4. **Estado**: Se mantiene estado consistente

### Manejo de Errores

```typescript
const result = await agent.execute(task)

if (result.status === 'error') {
  console.error(`Error en ${result.taskId}: ${result.error}`)
  // El orquestador continúa con las siguientes tareas
}
```

---

## 📈 Métricas y Monitoreo

### Métricas Disponibles

- Total de tareas ejecutadas
- Tareas completadas vs errores
- Cumplimiento BMAD
- Tiempo de ejecución
- Archivos creados/modificados

### Ejemplo de Monitoreo

```typescript
const report = orchestrator.generateReport()

console.log(`✅ Completadas: ${report.completed}/${report.totalTasks}`)
console.log(`❌ Errores: ${report.errors}`)
console.log(`📏 BMAD Compliant: ${report.bmadCompliant}/${report.totalTasks}`)
```

---

## 🚀 Próximos Pasos

1. **Extender Agentes**: Agregar más capacidades a cada agente
2. **Persistencia**: Guardar estado de ejecuciones
3. **UI Dashboard**: Crear dashboard para monitorear agentes
4. **Testing**: Tests automatizados para cada agente
5. **Logging**: Sistema de logs detallado

---

## 💡 Tips de Uso

1. **Prioriza tareas**: Usa `priority: 'high'` para tareas críticas
2. **Dependencias**: Define bien las dependencias para orden correcto
3. **Metadata**: Usa metadata para pasar contexto a los agentes
4. **Validación**: Revisa siempre el reporte después de ejecutar
5. **BMAD**: Confía en la validación automática, pero revisa warnings

---

**El framework está listo. Los albañiles digitales están esperando órdenes.**

**Última actualización**: 2024














