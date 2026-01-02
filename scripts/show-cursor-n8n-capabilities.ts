/**
 * Script para mostrar qué puede hacer Cursor con n8n
 * Ejecuta: tsx scripts/show-cursor-n8n-capabilities.ts
 */

import { readFileSync, existsSync, readdirSync } from 'fs'
import { resolve } from 'path'

async function showCapabilities() {
  console.log('🎯 QUÉ PUEDE HACER CURSOR CON n8n EN ROGERS IA\n')
  console.log('='.repeat(70) + '\n')

  // 1. Analizar estructura
  console.log('1️⃣ ANALIZAR ESTRUCTURA ACTUAL\n')
  console.log('   Cursor puede analizar tu código y detectar:')
  console.log('   ✅ Endpoints API disponibles')
  console.log('   ✅ Agentes implementados')
  console.log('   ✅ Integraciones configuradas')
  console.log('   ✅ Servicios disponibles')
  console.log('   ✅ Componentes React')
  console.log()
  console.log('   Comando en Cursor:')
  console.log('   @cursor analiza mi estructura y sugiere workflows de n8n')
  console.log()
  console.log('   Endpoint: GET /api/n8n/cursor/structure\n')

  // 2. Listar workflows
  console.log('2️⃣ LISTAR WORKFLOWS EXISTENTES\n')
  console.log('   Cursor puede ver qué workflows ya tienes:')
  console.log('   ✅ Lista todos los workflows en n8n')
  console.log('   ✅ Muestra estado (activo/inactivo)')
  console.log('   ✅ Identifica workflows faltantes')
  console.log()
  console.log('   Comando en Cursor:')
  console.log('   @cursor qué workflows tengo en n8n?')
  console.log()
  console.log('   Endpoint: GET /api/n8n/cursor/workflows?action=list\n')

  // 3. Sugerir estructura
  console.log('3️⃣ SUGERIR ESTRUCTURA DE WORKFLOWS\n')
  console.log('   Cursor puede sugerir workflows necesarios:\n')
  
  const workflows = [
    { name: 'cursor-code-supervisor', desc: 'Supervisa código desde Cursor', priority: '🔴 CRÍTICO' },
    { name: 'whatsapp-message-processor', desc: 'Procesa mensajes WhatsApp', priority: '🔴 CRÍTICO' },
    { name: 'payment-link-generator', desc: 'Genera links de pago automáticamente', priority: '🔴 CRÍTICO' },
    { name: 'kill-criteria-validator', desc: 'Valida y descarta leads muertos', priority: '🟡 MEDIO' },
    { name: 'dfe-compliance-monitor', desc: 'Monitorea compliance fiscal', priority: '🟡 MEDIO' },
    { name: 'weekly-roi-report', desc: 'Genera reportes de ROI', priority: '🟡 MEDIO' },
    { name: 'onboarding-automation', desc: 'Automatiza onboarding (TTFV < 3 min)', priority: '🟢 BAJO' },
    { name: 'focus-sprint-manager', desc: 'Gestiona Focus Sprints', priority: '🟢 BAJO' },
  ]

  workflows.forEach((wf, index) => {
    console.log(`   ${index + 1}. ${wf.name}`)
    console.log(`      ${wf.desc}`)
    console.log(`      Prioridad: ${wf.priority}\n`)
  })

  console.log('   Comando en Cursor:')
  console.log('   @cursor qué workflows necesito para ROGERS IA?')
  console.log()
  console.log('   Endpoint: GET /api/n8n/cursor/workflows?action=structure\n')

  // 4. Crear workflows
  console.log('4️⃣ CREAR WORKFLOWS AUTOMÁTICAMENTE\n')
  console.log('   Cursor puede generar prompts para crear workflows:')
  console.log('   ✅ Prompt listo para pegar en n8n AI Workflow Builder')
  console.log('   ✅ Estructura JSON del workflow')
  console.log('   ✅ Instrucciones paso a paso')
  console.log()
  console.log('   Comando en Cursor:')
  console.log('   @cursor crea el workflow de supervisión de código en n8n')
  console.log()
  console.log('   Endpoint: POST /api/n8n/cursor/workflows\n')

  // 5. Analizar estructura real
  console.log('5️⃣ ANÁLISIS DE TU ESTRUCTURA ACTUAL\n')
  
  const basePath = resolve(process.cwd())
  const endpoints: string[] = []
  const agents: string[] = []
  const integrations: string[] = []
  const services: string[] = []

  // Analizar endpoints
  const apiPath = resolve(basePath, 'src/app/api')
  if (existsSync(apiPath)) {
    const scanDir = (dir: string, prefix = '') => {
      try {
        const items = readdirSync(dir, { withFileTypes: true })
        items.forEach(item => {
          if (item.isDirectory()) {
            scanDir(resolve(dir, item.name), `${prefix}/${item.name}`)
          } else if (item.name === 'route.ts') {
            endpoints.push(`${prefix}`)
          }
        })
      } catch {}
    }
    scanDir(apiPath)
  }

  // Analizar agentes
  const agentsPath = resolve(basePath, 'src/lib/agents')
  if (existsSync(agentsPath)) {
    try {
      const items = readdirSync(agentsPath, { withFileTypes: true })
      items.forEach(item => {
        if (item.isFile() && item.name.endsWith('.ts') && !item.name.includes('index')) {
          agents.push(item.name.replace('.ts', ''))
        }
      })
    } catch {}
  }

  // Analizar integraciones
  const integrationsPath = resolve(basePath, 'src/lib/integrations')
  if (existsSync(integrationsPath)) {
    try {
      const items = readdirSync(integrationsPath, { withFileTypes: true })
      items.forEach(item => {
        if (item.isDirectory()) {
          integrations.push(item.name)
        }
      })
    } catch {}
  }

  // Analizar servicios
  const servicesPath = resolve(basePath, 'src/lib/services')
  if (existsSync(servicesPath)) {
    try {
      const items = readdirSync(servicesPath, { withFileTypes: true })
      items.forEach(item => {
        if (item.isFile() && item.name.endsWith('.ts')) {
          services.push(item.name.replace('.ts', ''))
        }
      })
    } catch {}
  }

  console.log(`   📊 Endpoints detectados: ${endpoints.length}`)
  if (endpoints.length > 0) {
    endpoints.slice(0, 5).forEach(ep => console.log(`      • ${ep}`))
    if (endpoints.length > 5) console.log(`      ... y ${endpoints.length - 5} más`)
  }
  console.log()

  console.log(`   🤖 Agentes detectados: ${agents.length}`)
  if (agents.length > 0) {
    agents.slice(0, 5).forEach(agent => console.log(`      • ${agent}`))
    if (agents.length > 5) console.log(`      ... y ${agents.length - 5} más`)
  }
  console.log()

  console.log(`   🔗 Integraciones detectadas: ${integrations.length}`)
  if (integrations.length > 0) {
    integrations.forEach(int => console.log(`      • ${int}`))
  }
  console.log()

  console.log(`   ⚙️  Servicios detectados: ${services.length}`)
  if (services.length > 0) {
    services.slice(0, 5).forEach(svc => console.log(`      • ${svc}`))
    if (services.length > 5) console.log(`      ... y ${services.length - 5} más`)
  }
  console.log()

  // 6. Sugerencias específicas
  console.log('6️⃣ SUGERENCIAS ESPECÍFICAS PARA TU CÓDIGO\n')
  
  const suggestions: string[] = []
  
  if (endpoints.some(e => e.includes('cursor'))) {
    suggestions.push('✅ Workflow de supervisión de código (cursor-code-supervisor)')
  }
  if (endpoints.some(e => e.includes('whatsapp'))) {
    suggestions.push('✅ Workflow de procesamiento WhatsApp (whatsapp-message-processor)')
  }
  if (endpoints.some(e => e.includes('mercadopago') || e.includes('payment'))) {
    suggestions.push('✅ Workflow de generación de pagos (payment-link-generator)')
  }
  if (agents.some(a => a.includes('compliance'))) {
    suggestions.push('✅ Workflow de monitoreo fiscal (dfe-compliance-monitor)')
  }
  if (services.some(s => s.includes('roi'))) {
    suggestions.push('✅ Workflow de reportes ROI (weekly-roi-report)')
  }
  if (endpoints.some(e => e.includes('onboarding'))) {
    suggestions.push('✅ Workflow de onboarding (onboarding-automation)')
  }

  if (suggestions.length > 0) {
    suggestions.forEach(s => console.log(`   ${s}`))
  } else {
    console.log('   💡 Ejecuta el análisis completo para ver sugerencias específicas')
  }
  console.log()

  // 7. Resumen
  console.log('='.repeat(70))
  console.log('📋 RESUMEN\n')
  console.log('Cursor puede:')
  console.log('   ✅ Analizar tu estructura de código')
  console.log('   ✅ Sugerir workflows necesarios')
  console.log('   ✅ Generar prompts para n8n AI Workflow Builder')
  console.log('   ✅ Conectar workflows con endpoints')
  console.log('   ✅ Configurar automatizaciones completas')
  console.log()
  console.log('🔗 Endpoints disponibles:')
  console.log('   • GET  /api/n8n/cursor/structure - Analiza estructura')
  console.log('   • GET  /api/n8n/cursor/workflows?action=list - Lista workflows')
  console.log('   • GET  /api/n8n/cursor/workflows?action=structure - Estructura sugerida')
  console.log('   • POST /api/n8n/cursor/workflows - Crea/actualiza workflow')
  console.log()
  console.log('📚 Documentación completa:')
  console.log('   • docs/CURSOR_N8N_CAPABILITIES.md')
  console.log('='.repeat(70) + '\n')
}

showCapabilities().catch((error) => {
  console.error('❌ Error:', error)
  process.exit(1)
})





