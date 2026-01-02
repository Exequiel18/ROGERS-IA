/**
 * Script para analizar workflows manualmente
 * Si no puedes acceder vía API, pásame los nombres de tus workflows
 */

import { writeFileSync } from 'fs'
import { resolve } from 'path'

// Workflows esperados
const EXPECTED_WORKFLOWS = {
  'cursor-code-supervisor': {
    name: 'Cursor Code Supervisor',
    description: 'Supervisa código desde Cursor usando agentes MAS',
    triggers: ['webhook'],
    requiredNodes: ['webhook', 'ai-agent', 'rag-query', 'validators', 'respond'],
    priority: 'high',
  },
  'whatsapp-message-processor': {
    name: 'WhatsApp Message Processor',
    description: 'Procesa mensajes de WhatsApp y responde usando RAG',
    triggers: ['webhook'],
    requiredNodes: ['webhook', 'extract-message', 'find-client', 'rag-query', 'openai', 'send-whatsapp', 'log'],
    priority: 'high',
  },
  'payment-link-generator': {
    name: 'Payment Link Generator',
    description: 'Genera links de pago cuando se detecta intención (>70% scoring)',
    triggers: ['webhook'],
    requiredNodes: ['webhook', 'check-scoring', 'generate-payment', 'send-whatsapp'],
    priority: 'high',
  },
  'kill-criteria-validator': {
    name: 'Kill Criteria Validator',
    description: 'Valida Kill Criteria y descarta leads muertos',
    triggers: ['cron'],
    schedule: '0 0 * * *',
    requiredNodes: ['cron', 'validate-leads', 'discard-dead', 'update-segments'],
    priority: 'medium',
  },
  'dfe-compliance-monitor': {
    name: 'DFE Compliance Monitor',
    description: 'Monitorea Domicilio Fiscal Electrónico y envía alertas',
    triggers: ['cron'],
    schedule: '0 10 * * 1',
    requiredNodes: ['cron', 'check-dfe', 'send-alerts'],
    priority: 'medium',
  },
  'weekly-roi-report': {
    name: 'Weekly ROI Report',
    description: 'Genera y envía reporte de ROI semanal',
    triggers: ['cron'],
    schedule: '0 9 * * 1',
    requiredNodes: ['cron', 'calculate-roi', 'generate-report', 'send-email'],
    priority: 'medium',
  },
  'onboarding-automation': {
    name: 'Onboarding Automation',
    description: 'Automatiza onboarding de nuevos usuarios (TTFV < 3 min)',
    triggers: ['webhook'],
    requiredNodes: ['webhook', 'detect-business', 'configure-whatsapp', 'first-victory'],
    priority: 'low',
  },
  'focus-sprint-manager': {
    name: 'Focus Sprint Manager',
    description: 'Gestiona Focus Sprints (50 min trabajo, 10 min descanso)',
    triggers: ['webhook', 'cron'],
    requiredNodes: ['webhook', 'start-sprint', 'block-distractions'],
    priority: 'low',
  },
}

function analyzeManual(workflowNames: string[]) {
  console.log('🔍 ANALIZANDO WORKFLOWS MANUALMENTE\n')
  console.log('='.repeat(70) + '\n')
  
  console.log('📋 Workflows que mencionaste:\n')
  workflowNames.forEach((name, index) => {
    console.log(`   ${index + 1}. ${name}`)
  })
  console.log()

  // Normalizar nombres
  const normalized = workflowNames.map(name => name.toLowerCase())
  
  // Identificar qué workflows faltan
  const missingWorkflows: any[] = []
  const foundWorkflows: any[] = []
  
  for (const [id, expected] of Object.entries(EXPECTED_WORKFLOWS)) {
    const found = normalized.some(name => 
      name.includes(id.toLowerCase()) || 
      name.includes((expected as any).name.toLowerCase()) ||
      id.toLowerCase().includes(name.replace(/\s+/g, '-'))
    )
    
    if (found) {
      foundWorkflows.push({
        id,
        name: (expected as any).name,
        yourName: workflowNames.find(n => 
          n.toLowerCase().includes(id.toLowerCase()) || 
          n.toLowerCase().includes((expected as any).name.toLowerCase())
        ),
      })
    } else {
      missingWorkflows.push({
        id,
        name: (expected as any).name,
        description: (expected as any).description,
        priority: (expected as any).priority,
        triggers: (expected as any).triggers,
        schedule: (expected as any).schedule,
        requiredNodes: (expected as any).requiredNodes,
        workflowFile: `docs/n8n-workflows/${id}-workflow.json`,
        where: 'Crear nuevo workflow',
      })
    }
  }

  // Analizar qué nodos pueden faltar en los workflows existentes
  const missingNodes: any[] = []
  
  for (const found of foundWorkflows) {
    const expected = EXPECTED_WORKFLOWS[found.id as keyof typeof EXPECTED_WORKFLOWS]
    if (!expected) continue
    
    // Generar sugerencias de nodos que podrían faltar
    const suggestions: any[] = []
    
    if (found.id.includes('whatsapp')) {
      suggestions.push({
        node: 'RAG Query - Consultar Contexto',
        type: 'HTTP Request',
        purpose: 'Consultar knowledge_base en Supabase para contexto del negocio',
        config: {
          url: '{{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/knowledge_base',
          method: 'GET',
          query: {
            user_id: 'eq.{{ $json.userId }}',
            activo: 'eq.true',
            limit: '5',
          },
        },
      })
      
      suggestions.push({
        node: 'Registrar en agent_logs',
        type: 'HTTP Request',
        purpose: 'Registrar mensaje y respuesta en Supabase',
        config: {
          url: '{{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/agent_logs',
          method: 'POST',
        },
      })
    }
    
    if (found.id.includes('payment')) {
      suggestions.push({
        node: 'Verificar Scoring',
        type: 'IF',
        purpose: 'Verificar si score_calificacion > 70%',
        condition: '{{ $json.score_calificacion }} > 70',
      })
    }
    
    if (suggestions.length > 0) {
      missingNodes.push({
        workflowName: found.yourName || found.name,
        workflowId: found.id,
        missingNodes: suggestions,
      })
    }
  }

  // Generar JSON completo
  const analysis = {
    timestamp: new Date().toISOString(),
    yourWorkflows: workflowNames,
    foundWorkflows: foundWorkflows.map(f => ({
      id: f.id,
      name: f.name,
      yourName: f.yourName,
    })),
    missingWorkflows,
    missingNodes,
    recommendations: [
      ...missingWorkflows.map((w: any) => `Crear workflow: ${w.name} (${w.priority} priority)`),
      ...missingNodes.map((n: any) => `Agregar nodos en: ${n.workflowName}`),
    ],
  }

  // Guardar JSON
  const outputPath = resolve(process.cwd(), 'n8n-workflows-analysis.json')
  writeFileSync(outputPath, JSON.stringify(analysis, null, 2), 'utf-8')

  console.log('='.repeat(70))
  console.log('📄 ANÁLISIS COMPLETO\n')
  
  if (foundWorkflows.length > 0) {
    console.log('✅ Workflows encontrados:\n')
    foundWorkflows.forEach(f => {
      console.log(`   • ${f.yourName || f.name}`)
      console.log(`     ID esperado: ${f.id}`)
    })
    console.log()
  }

  if (missingWorkflows.length > 0) {
    console.log('❌ Workflows faltantes:\n')
    missingWorkflows.forEach((w: any) => {
      console.log(`   • ${w.name} (${w.priority} priority)`)
      console.log(`     Descripción: ${w.description}`)
      console.log(`     Archivo: ${w.workflowFile}`)
    })
    console.log()
  }

  if (missingNodes.length > 0) {
    console.log('⚠️  Nodos que podrían faltar:\n')
    missingNodes.forEach((item: any) => {
      console.log(`   📋 Workflow: ${item.workflowName}`)
      item.missingNodes.forEach((node: any) => {
        console.log(`      • ${node.node}`)
        console.log(`        Tipo: ${node.type}`)
        console.log(`        Propósito: ${node.purpose}`)
      })
      console.log()
    })
  }

  console.log('='.repeat(70))
  console.log(`\n📄 Análisis guardado en: n8n-workflows-analysis.json\n`)
  
  return analysis
}

// Si se pasan argumentos, usarlos
const args = process.argv.slice(2)
if (args.length > 0) {
  analyzeManual(args)
} else {
  console.log('📋 Pásame los nombres de tus 2 workflows\n')
  console.log('Ejemplo:')
  console.log('  npm run analyze:n8n-manual "Mi Workflow WhatsApp" "Mi Workflow Supervisor"\n')
  console.log('O dime los nombres y los analizo aquí mismo\n')
}

export { analyzeManual }





