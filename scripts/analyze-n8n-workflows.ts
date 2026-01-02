/**
 * Script para analizar workflows existentes en n8n
 * Identifica qué falta y genera JSON con lo que falta
 */

import { createN8NClient } from '../src/lib/n8n/client'
import { createN8NMCPClient } from '../src/lib/n8n/mcp-client'
import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'

// Cargar variables de entorno
const envPath = resolve(process.cwd(), '.env.local')
if (existsSync(envPath)) {
  const envFile = readFileSync(envPath, 'utf-8')
  envFile.split('\n').forEach((line) => {
    const match = line.match(/^([^#=]+)=(.*)$/)
    if (match) {
      const key = match[1].trim()
      const value = match[2].trim().replace(/^["']|["']$/g, '')
      if (!process.env[key]) {
        process.env[key] = value
      }
    }
  })
}

// Workflows esperados según estructura de ROGERS IA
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

async function analyzeWorkflows() {
  console.log('🔍 ANALIZANDO WORKFLOWS EN n8n\n')
  console.log('='.repeat(70) + '\n')

  let workflows: any[] = []
  
  // Intentar obtener workflows vía API estándar
  try {
    const n8nClient = createN8NClient()
    workflows = await n8nClient.getWorkflows()
    console.log(`✅ Conectado a n8n vía API`)
    console.log(`📋 Workflows encontrados: ${Array.isArray(workflows) ? workflows.length : 0}\n`)
  } catch (error: any) {
    console.log(`⚠️  API estándar no disponible: ${error.message}`)
    
    // Intentar vía MCP
    try {
      const mcpClient = createN8NMCPClient()
      const resources = await mcpClient.listResources()
      console.log(`✅ Conectado a n8n vía MCP`)
      console.log(`📋 Recursos encontrados: ${Array.isArray(resources) ? resources.length : 0}\n`)
      
      // Convertir recursos a formato workflow si es necesario
      if (Array.isArray(resources)) {
        workflows = resources.map((r: any) => ({
          id: r.id || r.name,
          name: r.name || r.id,
          active: r.active !== false,
        }))
      }
    } catch (mcpError: any) {
      console.log(`⚠️  MCP también no disponible: ${mcpError.message}`)
      console.log(`💡 Generando análisis basado en estructura esperada\n`)
      
      // Retornar análisis basado en estructura esperada
      return generateMissingWorkflowsAnalysis([], EXPECTED_WORKFLOWS)
    }
  }

  if (!Array.isArray(workflows) || workflows.length === 0) {
    console.log('⚠️  No se encontraron workflows o la respuesta no es un array\n')
    return generateMissingWorkflowsAnalysis([], EXPECTED_WORKFLOWS)
  }

  // Mostrar workflows encontrados
  console.log('📊 WORKFLOWS ENCONTRADOS:\n')
  workflows.forEach((wf, index) => {
    console.log(`   ${index + 1}. ${wf.name || wf.id}`)
    console.log(`      ID: ${wf.id}`)
    console.log(`      Activo: ${wf.active ? '✅' : '❌'}`)
    console.log(`      Nodos: ${wf.nodes?.length || 0}`)
    console.log()
  })

  // Analizar cada workflow
  console.log('🔍 ANALIZANDO CADA WORKFLOW...\n')
  
  const analysisResults: any[] = []
  
  for (const workflow of workflows) {
    try {
      const n8nClient = createN8NClient()
      const fullWorkflow = await n8nClient.getWorkflow(workflow.id)
      
      const analysis = analyzeWorkflow(fullWorkflow, workflow.name || workflow.id)
      analysisResults.push(analysis)
      
      console.log(`📋 ${workflow.name || workflow.id}:`)
      console.log(`   Nodos: ${fullWorkflow.nodes?.length || 0}`)
      console.log(`   Triggers: ${analysis.triggers.join(', ') || 'Ninguno'}`)
      console.log(`   Estado: ${analysis.complete ? '✅ Completo' : '⚠️  Incompleto'}`)
      if (analysis.missingNodes.length > 0) {
        console.log(`   Faltan: ${analysis.missingNodes.join(', ')}`)
      }
      console.log()
    } catch (error: any) {
      console.log(`   ⚠️  Error analizando: ${error.message}\n`)
    }
  }

  // Generar análisis de qué falta
  const missingAnalysis = generateMissingWorkflowsAnalysis(workflows, EXPECTED_WORKFLOWS, analysisResults)
  
  // Guardar resultado en JSON
  const outputPath = resolve(process.cwd(), 'n8n-workflows-analysis.json')
  const fs = await import('fs')
  fs.writeFileSync(outputPath, JSON.stringify(missingAnalysis, null, 2), 'utf-8')
  
  console.log('='.repeat(70))
  console.log('📄 ANÁLISIS COMPLETO GUARDADO\n')
  console.log(`   Archivo: n8n-workflows-analysis.json`)
  console.log()
  console.log('📋 RESUMEN DE LO QUE FALTA:\n')
  
  if (missingAnalysis.missingWorkflows.length > 0) {
    console.log('❌ Workflows faltantes:')
    missingAnalysis.missingWorkflows.forEach((wf: any) => {
      console.log(`   • ${wf.name} (${wf.id})`)
      console.log(`     Prioridad: ${wf.priority}`)
      console.log(`     Descripción: ${wf.description}`)
    })
    console.log()
  }

  if (missingAnalysis.missingNodes.length > 0) {
    console.log('⚠️  Nodos faltantes en workflows existentes:')
    missingAnalysis.missingNodes.forEach((item: any) => {
      console.log(`   • Workflow: ${item.workflowName}`)
      console.log(`     Faltan: ${item.missingNodes.join(', ')}`)
    })
    console.log()
  }

  if (missingAnalysis.missingWorkflows.length === 0 && missingAnalysis.missingNodes.length === 0) {
    console.log('✅ ¡Todo está completo! No falta nada.\n')
  }

  console.log('='.repeat(70) + '\n')
  
  return missingAnalysis
}

function analyzeWorkflow(workflow: any, workflowName: string) {
  const nodes = workflow.nodes || []
  const nodeTypes = nodes.map((n: any) => n.type)
  const nodeNames = nodes.map((n: any) => n.name?.toLowerCase() || '')
  
  // Detectar triggers
  const triggers: string[] = []
  if (nodeTypes.includes('n8n-nodes-base.webhook')) triggers.push('webhook')
  if (nodeTypes.includes('n8n-nodes-base.cron')) triggers.push('cron')
  if (nodeTypes.includes('n8n-nodes-base.schedule')) triggers.push('schedule')
  
  // Detectar funcionalidades
  const hasOpenAI = nodeTypes.some((t: string) => t.includes('openai') || t.includes('langchain'))
  const hasSupabase = nodeNames.some((n: string) => n.includes('supabase') || n.includes('rag'))
  const hasWhatsApp = nodeNames.some((n: string) => n.includes('whatsapp'))
  const hasPayment = nodeNames.some((n: string) => n.includes('payment') || n.includes('pago'))
  const hasCode = nodeTypes.includes('n8n-nodes-base.code')
  const hasHTTP = nodeTypes.includes('n8n-nodes-base.httpRequest')
  
  // Identificar qué falta según el tipo de workflow
  const missingNodes: string[] = []
  
  if (workflowName.toLowerCase().includes('whatsapp')) {
    if (!hasSupabase) missingNodes.push('rag-query')
    if (!hasOpenAI) missingNodes.push('openai-response')
    if (!hasWhatsApp) missingNodes.push('send-whatsapp')
  }
  
  if (workflowName.toLowerCase().includes('payment')) {
    if (!hasPayment) missingNodes.push('generate-payment')
    if (!hasHTTP) missingNodes.push('call-payment-api')
  }
  
  if (workflowName.toLowerCase().includes('cursor') || workflowName.toLowerCase().includes('supervisor')) {
    if (!hasCode) missingNodes.push('validators')
    if (!hasSupabase) missingNodes.push('rag-query')
  }

  return {
    workflowName,
    nodes: nodes.length,
    triggers,
    hasOpenAI,
    hasSupabase,
    hasWhatsApp,
    hasPayment,
    complete: missingNodes.length === 0,
    missingNodes,
  }
}

function generateMissingWorkflowsAnalysis(
  existingWorkflows: any[],
  expectedWorkflows: any,
  analysisResults: any[] = []
) {
  const existingNames = existingWorkflows.map((wf: any) => 
    (wf.name || wf.id || '').toLowerCase()
  )
  
  const missingWorkflows: any[] = []
  const missingNodes: any[] = []
  
  // Verificar workflows faltantes
  for (const [id, expected] of Object.entries(expectedWorkflows)) {
    const found = existingNames.some(name => 
      name.includes(id.toLowerCase()) || 
      name.includes((expected as any).name.toLowerCase())
    )
    
    if (!found) {
      missingWorkflows.push({
        id,
        name: (expected as any).name,
        description: (expected as any).description,
        priority: (expected as any).priority,
        triggers: (expected as any).triggers,
        schedule: (expected as any).schedule,
        requiredNodes: (expected as any).requiredNodes,
        workflowFile: `docs/n8n-workflows/${id}-workflow.json`,
        promptFile: `docs/PROMPT_WORKFLOW_${id.toUpperCase().replace(/-/g, '_')}.md`,
      })
    }
  }
  
  // Verificar nodos faltantes en workflows existentes
  for (const analysis of analysisResults) {
    if (analysis.missingNodes.length > 0) {
      missingNodes.push({
        workflowName: analysis.workflowName,
        missingNodes: analysis.missingNodes,
        suggestions: generateNodeSuggestions(analysis.workflowName, analysis.missingNodes),
      })
    }
  }
  
  return {
    timestamp: new Date().toISOString(),
    totalWorkflows: existingWorkflows.length,
    expectedWorkflows: Object.keys(expectedWorkflows).length,
    missingWorkflows,
    missingNodes,
    recommendations: generateRecommendations(missingWorkflows, missingNodes),
  }
}

function generateNodeSuggestions(workflowName: string, missingNodes: string[]) {
  const suggestions: any[] = []
  
  for (const node of missingNodes) {
    if (node === 'rag-query') {
      suggestions.push({
        node: 'RAG Query',
        type: 'HTTP Request',
        config: {
          url: '{{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/knowledge_base',
          method: 'GET',
          headers: {
            apikey: '{{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}',
            Authorization: 'Bearer {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}',
          },
          query: {
            user_id: 'eq.{{ $json.userId }}',
            activo: 'eq.true',
            limit: '5',
          },
        },
        where: workflowName,
      })
    }
    
    if (node === 'openai-response') {
      suggestions.push({
        node: 'OpenAI Response',
        type: 'OpenAI Chat Model',
        config: {
          model: 'gpt-4o',
          temperature: 0.7,
          systemPrompt: 'Eres el Agente Operador de ROGERS IA...',
        },
        where: workflowName,
      })
    }
    
    if (node === 'send-whatsapp') {
      suggestions.push({
        node: 'Send WhatsApp',
        type: 'HTTP Request',
        config: {
          url: 'https://graph.facebook.com/v18.0/{{ $env.WHATSAPP_PHONE_NUMBER_ID }}/messages',
          method: 'POST',
          headers: {
            Authorization: 'Bearer {{ $env.WHATSAPP_ACCESS_TOKEN }}',
          },
        },
        where: workflowName,
      })
    }
  }
  
  return suggestions
}

function generateRecommendations(missingWorkflows: any[], missingNodes: any[]) {
  const recommendations: string[] = []
  
  if (missingWorkflows.length > 0) {
    recommendations.push(`Crear ${missingWorkflows.length} workflow(s) faltante(s)`)
    
    const highPriority = missingWorkflows.filter((w: any) => w.priority === 'high')
    if (highPriority.length > 0) {
      recommendations.push(`Prioridad alta: ${highPriority.map((w: any) => w.name).join(', ')}`)
    }
  }
  
  if (missingNodes.length > 0) {
    recommendations.push(`Agregar nodos faltantes en ${missingNodes.length} workflow(s) existente(s)`)
  }
  
  return recommendations
}

analyzeWorkflows().catch((error) => {
  console.error('❌ Error en análisis:', error)
  process.exit(1)
})

