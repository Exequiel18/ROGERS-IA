/**
 * API para que Cursor configure la estructura de ROGERS IA usando n8n
 * Analiza el código y sugiere workflows necesarios
 */

import { NextRequest, NextResponse } from 'next/server'
import { readFileSync, existsSync, readdirSync } from 'fs'
import { resolve } from 'path'

/**
 * Analiza la estructura de ROGERS IA y sugiere workflows
 */
export async function GET(request: NextRequest) {
  try {
    const structure = await analyzeRogersIAStructure()
    
    return NextResponse.json({
      success: true,
      structure,
      suggestedWorkflows: generateWorkflowSuggestions(structure),
      nextSteps: [
        '1. Revisa los workflows sugeridos',
        '2. Crea los workflows en n8n usando los prompts proporcionados',
        '3. Conecta los workflows con los endpoints correspondientes',
        '4. Activa los workflows',
      ],
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Error analizando estructura' },
      { status: 500 }
    )
  }
}

/**
 * Analiza la estructura de ROGERS IA
 */
async function analyzeRogersIAStructure() {
  const basePath = resolve(process.cwd())
  
  return {
    endpoints: analyzeEndpoints(),
    agents: analyzeAgents(),
    integrations: analyzeIntegrations(),
    services: analyzeServices(),
    components: analyzeComponents(),
  }
}

function analyzeEndpoints() {
  const apiPath = resolve(process.cwd(), 'src/app/api')
  const endpoints: string[] = []
  
  if (existsSync(apiPath)) {
    const scanDir = (dir: string, prefix = '') => {
      const items = readdirSync(dir, { withFileTypes: true })
      items.forEach(item => {
        if (item.isDirectory()) {
          scanDir(resolve(dir, item.name), `${prefix}/${item.name}`)
        } else if (item.name === 'route.ts') {
          endpoints.push(`${prefix}`)
        }
      })
    }
    scanDir(apiPath)
  }
  
  return endpoints
}

function analyzeAgents() {
  const agentsPath = resolve(process.cwd(), 'src/lib/agents')
  const agents: string[] = []
  
  if (existsSync(agentsPath)) {
    const items = readdirSync(agentsPath, { withFileTypes: true })
    items.forEach(item => {
      if (item.isFile() && item.name.endsWith('.ts') && !item.name.includes('index')) {
        agents.push(item.name.replace('.ts', ''))
      }
    })
  }
  
  return agents
}

function analyzeIntegrations() {
  const integrationsPath = resolve(process.cwd(), 'src/lib/integrations')
  const integrations: string[] = []
  
  if (existsSync(integrationsPath)) {
    const items = readdirSync(integrationsPath, { withFileTypes: true })
    items.forEach(item => {
      if (item.isDirectory()) {
        integrations.push(item.name)
      }
    })
  }
  
  return integrations
}

function analyzeServices() {
  const servicesPath = resolve(process.cwd(), 'src/lib/services')
  const services: string[] = []
  
  if (existsSync(servicesPath)) {
    const items = readdirSync(servicesPath, { withFileTypes: true })
    items.forEach(item => {
      if (item.isFile() && item.name.endsWith('.ts')) {
        services.push(item.name.replace('.ts', ''))
      }
    })
  }
  
  return services
}

function analyzeComponents() {
  const componentsPath = resolve(process.cwd(), 'src/components')
  const components: string[] = []
  
  if (existsSync(componentsPath)) {
    const scanDir = (dir: string) => {
      const items = readdirSync(dir, { withFileTypes: true })
      items.forEach(item => {
        if (item.isDirectory()) {
          scanDir(resolve(dir, item.name))
        } else if (item.name.endsWith('.tsx')) {
          components.push(item.name.replace('.tsx', ''))
        }
      })
    }
    scanDir(componentsPath)
  }
  
  return components
}

/**
 * Genera sugerencias de workflows basadas en la estructura
 */
function generateWorkflowSuggestions(structure: any) {
  const suggestions = []

  // Workflow de supervisión de código
  if (structure.endpoints.some((e: string) => e.includes('cursor'))) {
    suggestions.push({
      name: 'cursor-code-supervisor',
      priority: 'high',
      reason: 'Endpoint de supervisión detectado',
      prompt: 'Crea un workflow que supervise código desde Cursor usando agentes MAS',
    })
  }

  // Workflow de WhatsApp
  if (structure.endpoints.some((e: string) => e.includes('whatsapp'))) {
    suggestions.push({
      name: 'whatsapp-automation',
      priority: 'high',
      reason: 'Integración WhatsApp detectada',
      prompt: 'Crea un workflow que procese mensajes de WhatsApp y responda usando RAG',
    })
  }

  // Workflow de pagos
  if (structure.endpoints.some((e: string) => e.includes('mercadopago') || e.includes('payment'))) {
    suggestions.push({
      name: 'payment-automation',
      priority: 'high',
      reason: 'Integración Mercado Pago detectada',
      prompt: 'Crea un workflow que genere links de pago automáticamente cuando se detecta intención',
    })
  }

  // Workflow de compliance
  if (structure.agents.some((a: string) => a.includes('compliance'))) {
    suggestions.push({
      name: 'compliance-monitor',
      priority: 'medium',
      reason: 'Agente de compliance detectado',
      prompt: 'Crea un workflow que monitoree compliance fiscal (DFE, AFIP) y envíe alertas',
    })
  }

  // Workflow de ROI
  if (structure.services.some((s: string) => s.includes('roi'))) {
    suggestions.push({
      name: 'roi-tracking',
      priority: 'medium',
      reason: 'Servicio de ROI detectado',
      prompt: 'Crea un workflow que genere reportes de ROI semanales automáticamente',
    })
  }

  return suggestions
}





