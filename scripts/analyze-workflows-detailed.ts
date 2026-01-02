/**
 * Análisis detallado de workflows basado en nombres reales
 */

const YOUR_WORKFLOWS = [
  'Generador de flujo de trabajo de IA',
  'Procesador de mensajes de WhatsApp - ROGERS IA',
]

// Mapeo de workflows detectados
const WORKFLOW_MAPPING: Record<string, string> = {
  'generador de flujo de trabajo de ia': 'cursor-code-supervisor',
  'ai workflow generator': 'cursor-code-supervisor',
  'procesador de mensajes de whatsapp': 'whatsapp-message-processor',
  'whatsapp message processor': 'whatsapp-message-processor',
}

// Workflows esperados con detalles completos
const EXPECTED_WORKFLOWS = {
  'cursor-code-supervisor': {
    name: 'Cursor Code Supervisor',
    description: 'Supervisa código desde Cursor usando agentes MAS',
    triggers: ['webhook'],
    requiredNodes: [
      { type: 'webhook', name: 'Webhook - Cursor', purpose: 'Recibe código desde Cursor' },
      { type: 'ai-agent', name: 'AI Supervisor Principal', purpose: 'Coordina agentes especializados' },
      { type: 'http-request', name: 'RAG - Consultar Reglas', purpose: 'Consulta reglas desde Supabase' },
      { type: 'code', name: 'Validador - Negro Puro', purpose: 'Valida que no use #000000' },
      { type: 'code', name: 'Validador - Límite Líneas', purpose: 'Valida máximo 500 líneas' },
      { type: 'code', name: 'Validador - Comisión MP', purpose: 'Valida comisión Mercado Pago 3.5%' },
      { type: 'merge', name: 'Combinar Validaciones', purpose: 'Combina resultados' },
      { type: 'if', name: 'Si Aprobado', purpose: 'Evalúa veredicto' },
      { type: 'respond', name: 'Responder - Aprobado/Rechazado', purpose: 'Devuelve resultado' },
    ],
    priority: 'high',
  },
  'whatsapp-message-processor': {
    name: 'WhatsApp Message Processor',
    description: 'Procesa mensajes de WhatsApp y responde usando RAG',
    triggers: ['webhook'],
    requiredNodes: [
      { type: 'webhook', name: 'Webhook - WhatsApp', purpose: 'Recibe mensajes de WhatsApp' },
      { type: 'code', name: 'Extraer Mensaje', purpose: 'Extrae datos del mensaje' },
      { type: 'http-request', name: 'Buscar Cliente en Supabase', purpose: 'Busca cliente por WhatsApp' },
      { type: 'http-request', name: 'RAG - Consultar Contexto', purpose: 'Consulta knowledge_base para contexto' },
      { type: 'openai', name: 'Generar Respuesta (OpenAI)', purpose: 'Genera respuesta inteligente' },
      { type: 'code', name: 'Detectar Handoff', purpose: 'Detecta si requiere humano' },
      { type: 'http-request', name: 'Enviar por WhatsApp', purpose: 'Envía respuesta por WhatsApp' },
      { type: 'http-request', name: 'Registrar en agent_logs', purpose: 'Registra en Supabase' },
      { type: 'if', name: 'Si Scoring > 70%', purpose: 'Verifica scoring para generar pago' },
      { type: 'http-request', name: 'Generar Link de Pago', purpose: 'Genera link si scoring alto' },
      { type: 'http-request', name: 'Enviar Link por WhatsApp', purpose: 'Envía link automáticamente' },
      { type: 'respond', name: 'Responder - Éxito', purpose: 'Responde al webhook' },
    ],
    priority: 'high',
  },
  'payment-link-generator': {
    name: 'Payment Link Generator',
    description: 'Genera links de pago cuando se detecta intención (>70% scoring)',
    triggers: ['webhook'],
    requiredNodes: [
      { type: 'webhook', name: 'Webhook - Payment Intent', purpose: 'Recibe trigger de intención de pago' },
      { type: 'if', name: 'Verificar Scoring', purpose: 'Verifica que scoring > 70%' },
      { type: 'if', name: 'Verificar Intención', purpose: 'Verifica que confidence > 0.7' },
      { type: 'http-request', name: 'Generar Link Mercado Pago', purpose: 'Genera link (restando 3.5%)' },
      { type: 'http-request', name: 'Enviar por WhatsApp', purpose: 'Envía link al cliente' },
      { type: 'http-request', name: 'Registrar Pago', purpose: 'Registra en base de datos' },
    ],
    priority: 'high',
  },
  'kill-criteria-validator': {
    name: 'Kill Criteria Validator',
    description: 'Valida Kill Criteria y descarta leads muertos',
    triggers: ['cron'],
    schedule: '0 0 * * *',
    requiredNodes: [
      { type: 'cron', name: 'Cron - Diario', purpose: 'Ejecuta diariamente a medianoche' },
      { type: 'http-request', name: 'Obtener Leads', purpose: 'Obtiene todos los leads activos' },
      { type: 'code', name: 'Validar Kill Criteria', purpose: 'Aplica reglas de descarte' },
      { type: 'http-request', name: 'Actualizar Segmentos', purpose: 'Marca leads como descartados' },
      { type: 'http-request', name: 'Registrar Descarte', purpose: 'Registra en agent_logs' },
    ],
    priority: 'medium',
  },
  'dfe-compliance-monitor': {
    name: 'DFE Compliance Monitor',
    description: 'Monitorea Domicilio Fiscal Electrónico y envía alertas',
    triggers: ['cron'],
    schedule: '0 10 * * 1',
    requiredNodes: [
      { type: 'cron', name: 'Cron - Semanal', purpose: 'Ejecuta Lunes 10 AM' },
      { type: 'http-request', name: 'Obtener Usuarios Activos', purpose: 'Obtiene usuarios con CUIT' },
      { type: 'http-request', name: 'Verificar DFE', purpose: 'Verifica DFE en AFIP' },
      { type: 'if', name: 'Si Hay Alertas', purpose: 'Evalúa si hay problemas' },
      { type: 'http-request', name: 'Enviar Alerta WhatsApp', purpose: 'Envía alerta al usuario' },
      { type: 'http-request', name: 'Registrar Alerta', purpose: 'Registra en agent_logs' },
    ],
    priority: 'medium',
  },
  'weekly-roi-report': {
    name: 'Weekly ROI Report',
    description: 'Genera y envía reporte de ROI semanal',
    triggers: ['cron'],
    schedule: '0 9 * * 1',
    requiredNodes: [
      { type: 'cron', name: 'Cron - Lunes 9 AM', purpose: 'Ejecuta semanalmente' },
      { type: 'http-request', name: 'Calcular ROI', purpose: 'Calcula ROI de la semana' },
      { type: 'code', name: 'Generar Reporte', purpose: 'Genera reporte en formato legible' },
      { type: 'http-request', name: 'Enviar por Email', purpose: 'Envía reporte por email' },
      { type: 'http-request', name: 'Registrar Reporte', purpose: 'Guarda reporte en BD' },
    ],
    priority: 'medium',
  },
  'onboarding-automation': {
    name: 'Onboarding Automation',
    description: 'Automatiza onboarding de nuevos usuarios (TTFV < 3 min)',
    triggers: ['webhook'],
    requiredNodes: [
      { type: 'webhook', name: 'Webhook - Onboarding', purpose: 'Recibe nuevo usuario' },
      { type: 'code', name: 'Detectar Tipo de Negocio', purpose: 'Analiza datos del usuario' },
      { type: 'http-request', name: 'Configurar WhatsApp', purpose: 'Configura WhatsApp con un clic' },
      { type: 'http-request', name: 'Generar Primera Victoria', purpose: 'Genera link de pago inicial' },
      { type: 'http-request', name: 'Enviar Confetti', purpose: 'Muestra mensaje de éxito' },
    ],
    priority: 'low',
  },
  'focus-sprint-manager': {
    name: 'Focus Sprint Manager',
    description: 'Gestiona Focus Sprints (50 min trabajo, 10 min descanso)',
    triggers: ['webhook', 'cron'],
    requiredNodes: [
      { type: 'webhook', name: 'Webhook - Start Sprint', purpose: 'Inicia sprint' },
      { type: 'code', name: 'Verificar Teléfono', purpose: 'Exige confirmación de teléfono en otra habitación' },
      { type: 'cron', name: 'Timer 50 Minutos', purpose: 'Timer de trabajo' },
      { type: 'code', name: 'Bloquear Distracciones', purpose: 'Bloquea notificaciones' },
      { type: 'http-request', name: 'Registrar Productividad', purpose: 'Trackea tiempo de enfoque' },
    ],
    priority: 'low',
  },
}

function analyzeDetailed() {
  console.log('🔍 ANÁLISIS DETALLADO DE TUS WORKFLOWS\n')
  console.log('='.repeat(70) + '\n')

  // Identificar workflows
  const workflow1 = YOUR_WORKFLOWS[0].toLowerCase()
  const workflow2 = YOUR_WORKFLOWS[1].toLowerCase()

  let workflow1Id = 'unknown'
  let workflow2Id = 'whatsapp-message-processor'

  // Detectar workflow 1
  if (workflow1.includes('generador') || workflow1.includes('ai') || workflow1.includes('workflow')) {
    workflow1Id = 'cursor-code-supervisor'
  }

  // Detectar workflow 2 (claramente WhatsApp)
  if (workflow2.includes('whatsapp') || workflow2.includes('mensaje')) {
    workflow2Id = 'whatsapp-message-processor'
  }

  console.log('📋 WORKFLOWS IDENTIFICADOS:\n')
  console.log(`   1. "${YOUR_WORKFLOWS[0]}"`)
  console.log(`      → Detectado como: ${EXPECTED_WORKFLOWS[workflow1Id as keyof typeof EXPECTED_WORKFLOWS]?.name || 'Desconocido'}\n`)
  console.log(`   2. "${YOUR_WORKFLOWS[1]}"`)
  console.log(`      → Detectado como: ${EXPECTED_WORKFLOWS[workflow2Id as keyof typeof EXPECTED_WORKFLOWS]?.name || 'Desconocido'}\n`)

  // Analizar qué falta
  const foundIds = [workflow1Id, workflow2Id].filter(id => id !== 'unknown')
  const allExpectedIds = Object.keys(EXPECTED_WORKFLOWS)
  const missingIds = allExpectedIds.filter(id => !foundIds.includes(id))

  // Generar análisis detallado
  const analysis = {
    timestamp: new Date().toISOString(),
    yourWorkflows: YOUR_WORKFLOWS,
    identifiedWorkflows: [
      {
        yourName: YOUR_WORKFLOWS[0],
        id: workflow1Id,
        name: EXPECTED_WORKFLOWS[workflow1Id as keyof typeof EXPECTED_WORKFLOWS]?.name || 'Desconocido',
        status: workflow1Id !== 'unknown' ? 'identified' : 'unknown',
      },
      {
        yourName: YOUR_WORKFLOWS[1],
        id: workflow2Id,
        name: EXPECTED_WORKFLOWS[workflow2Id as keyof typeof EXPECTED_WORKFLOWS]?.name || 'Desconocido',
        status: 'identified',
      },
    ],
    missingWorkflows: missingIds.map(id => ({
      id,
      ...EXPECTED_WORKFLOWS[id as keyof typeof EXPECTED_WORKFLOWS],
      where: 'Crear nuevo workflow',
      workflowFile: `docs/n8n-workflows/${id}-workflow.json`,
    })),
    potentialMissingNodes: generatePotentialMissingNodes(workflow1Id, workflow2Id),
  }

  // Guardar JSON
  const fs = require('fs')
  const path = require('path')
  const outputPath = path.resolve(process.cwd(), 'n8n-workflows-analysis-detailed.json')
  fs.writeFileSync(outputPath, JSON.stringify(analysis, null, 2), 'utf-8')

  // Mostrar resultados
  console.log('='.repeat(70))
  console.log('📊 ANÁLISIS COMPLETO\n')

  if (analysis.missingWorkflows.length > 0) {
    console.log('❌ WORKFLOWS FALTANTES:\n')
    analysis.missingWorkflows.forEach((wf: any, index: number) => {
      console.log(`   ${index + 1}. ${wf.name} (${wf.priority} priority)`)
      console.log(`      Descripción: ${wf.description}`)
      console.log(`      Triggers: ${wf.triggers.join(', ')}`)
      if (wf.schedule) {
        console.log(`      Schedule: ${wf.schedule}`)
      }
      console.log(`      Archivo: ${wf.workflowFile}`)
      console.log(`      Dónde: ${wf.where}`)
      console.log()
    })
  }

  if (analysis.potentialMissingNodes.length > 0) {
    console.log('⚠️  NODOS QUE PODRÍAN FALTAR EN TUS WORKFLOWS:\n')
    analysis.potentialMissingNodes.forEach((item: any) => {
      console.log(`   📋 Workflow: ${item.workflowName}`)
      console.log(`      Workflow ID: ${item.workflowId}\n`)
      item.missingNodes.forEach((node: any, idx: number) => {
        console.log(`      ${idx + 1}. ${node.name}`)
        console.log(`         Tipo: ${node.type}`)
        console.log(`         Propósito: ${node.purpose}`)
        console.log(`         Dónde agregar: ${node.where}`)
        if (node.config) {
          console.log(`         Config: ${JSON.stringify(node.config, null, 12).split('\n').map((l: string, i: number) => i === 0 ? l : '         ' + l).join('\n')}`)
        }
        console.log()
      })
    })
  }

  console.log('='.repeat(70))
  console.log(`\n📄 Análisis detallado guardado en: n8n-workflows-analysis-detailed.json\n`)

  return analysis
}

function generatePotentialMissingNodes(workflow1Id: string, workflow2Id: string) {
  const missing: any[] = []

  // Análisis para WhatsApp Message Processor
  if (workflow2Id === 'whatsapp-message-processor') {
    missing.push({
      workflowName: 'Procesador de mensajes de WhatsApp - ROGERS IA',
      workflowId: 'whatsapp-message-processor',
      missingNodes: [
        {
          name: 'RAG - Consultar Contexto',
          type: 'HTTP Request',
          purpose: 'Consulta knowledge_base en Supabase para obtener contexto del negocio y personalizar respuestas',
          where: 'Agregar después del nodo "Buscar Cliente en Supabase", antes de "Generar Respuesta"',
          config: {
            url: '{{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/knowledge_base',
            method: 'GET',
            headers: {
              apikey: '{{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}',
              Authorization: 'Bearer {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}',
            },
            query: {
              user_id: 'eq.{{ $(\'Buscar Cliente en Supabase\').item.json[0]?.user_id }}',
              activo: 'eq.true',
              select: 'id,contenido,metadata,tipo',
              limit: '5',
            },
          },
          connection: 'Conectar salida a "Generar Respuesta (OpenAI)" para incluir contexto en el prompt',
        },
        {
          name: 'Registrar en agent_logs',
          type: 'HTTP Request',
          purpose: 'Registra mensaje y respuesta en Supabase para auditoría y análisis',
          where: 'Agregar después de "Enviar por WhatsApp"',
          config: {
            url: '{{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/agent_logs',
            method: 'POST',
            headers: {
              apikey: '{{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}',
              Authorization: 'Bearer {{ $env.NEXT_PUBLIC_SUPABASE_ANON_KEY }}',
              'Content-Type': 'application/json',
              Prefer: 'return=representation',
            },
            body: {
              user_id: '{{ $(\'Buscar Cliente en Supabase\').item.json[0]?.user_id }}',
              client_id: '{{ $(\'Buscar Cliente en Supabase\').item.json[0]?.id }}',
              conversacion_id: '{{ $json.messageId }}',
              tipo_evento: 'mensaje',
              mensaje_usuario: '{{ $json.message }}',
              respuesta_agente: '{{ $(\'Generar Respuesta (OpenAI)\').item.json.response }}',
              metadata: {
                contextUsed: '{{ JSON.stringify($(\'RAG - Consultar Contexto\').item.json) }}',
                requiresHandoff: '{{ $(\'Detectar Handoff\').item.json.requiresHandoff }}',
              },
            },
          },
          connection: 'Conectar salida al nodo final de respuesta',
        },
        {
          name: 'Si Scoring > 70%',
          type: 'IF',
          purpose: 'Verifica si el cliente tiene scoring alto para generar link de pago automáticamente',
          where: 'Agregar después de "Enviar por WhatsApp", antes del nodo final',
          config: {
            condition: {
              leftValue: '{{ $(\'Buscar Cliente en Supabase\').item.json[0]?.score_calificacion || 0 }}',
              operation: 'larger',
              rightValue: 70,
            },
          },
          connection: 'Si TRUE → conectar a "Generar Link de Pago", si FALSE → conectar a nodo final',
        },
        {
          name: 'Generar Link de Pago',
          type: 'HTTP Request',
          purpose: 'Genera link de pago con Mercado Pago cuando scoring > 70%',
          where: 'Agregar en la rama TRUE de "Si Scoring > 70%"',
          config: {
            url: '{{ $env.NEXT_PUBLIC_APP_URL || "http://localhost:3000" }}/api/mercadopago/create-payment',
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: {
              userId: '{{ $(\'Buscar Cliente en Supabase\').item.json[0]?.user_id }}',
              clientId: '{{ $(\'Buscar Cliente en Supabase\').item.json[0]?.id }}',
              monto: 10000,
              descripcion: 'Pago ROGERS IA',
            },
          },
          connection: 'Conectar salida a "Enviar Link por WhatsApp"',
        },
        {
          name: 'Enviar Link por WhatsApp',
          type: 'HTTP Request',
          purpose: 'Envía el link de pago automáticamente por WhatsApp',
          where: 'Agregar después de "Generar Link de Pago"',
          config: {
            url: 'https://graph.facebook.com/v18.0/{{ $env.WHATSAPP_PHONE_NUMBER_ID }}/messages',
            method: 'POST',
            headers: {
              Authorization: 'Bearer {{ $env.WHATSAPP_ACCESS_TOKEN }}',
              'Content-Type': 'application/json',
            },
            body: {
              messaging_product: 'whatsapp',
              to: '{{ $json.from }}',
              type: 'text',
              text: {
                body: '🎉 ¡Perfecto! Acá está tu link de pago: {{ $(\'Generar Link de Pago\').item.json.paymentLink || $(\'Generar Link de Pago\').item.json.link }}',
              },
            },
          },
          connection: 'Conectar salida al nodo final',
        },
      ],
    })
  }

  // Análisis para Cursor Code Supervisor (si es el workflow 1)
  if (workflow1Id === 'cursor-code-supervisor') {
    missing.push({
      workflowName: 'Generador de flujo de trabajo de IA',
      workflowId: 'cursor-code-supervisor',
      missingNodes: [
        {
          name: 'RAG - Consultar Reglas',
          type: 'HTTP Request',
          purpose: 'Consulta reglas de FOCO+ desde Supabase knowledge_base',
          where: 'Agregar después del webhook, antes del AI Supervisor',
          config: {
            url: '{{ $env.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/knowledge_base',
            method: 'GET',
            query: {
              tipo: 'eq.politica',
              select: 'contenido,metadata,tipo',
            },
          },
        },
        {
          name: 'Validador - Comisión Mercado Pago',
          type: 'Code',
          purpose: 'Valida que se reste comisión de Mercado Pago (3.5%)',
          where: 'Agregar después del webhook, en paralelo con otros validadores',
          code: `const code = $json.body?.code || '';
const hasPayment = code.includes('mercadopago') || code.includes('payment') || code.includes('pago');
const hasCommission = /\\*?\\s*0?\\.?035|3\\.5\\s*\\/\\s*100|comision.*3\\.5/i.test(code);

const issue = hasPayment && !hasCommission ? 'Cálculo sin restar comisión Mercado Pago (3.5%)' : null;

return {
  json: {
    hasPayment,
    hasCommission,
    issue,
    approved: !issue
  }
};`,
        },
      ],
    })
  }

  return missing
}

const analysis = analyzeDetailed()
const fs = require('fs')
const path = require('path')

// Generar JSON final con formato específico
const finalJson = {
  timestamp: new Date().toISOString(),
  analysis: {
    yourWorkflows: YOUR_WORKFLOWS,
    found: analysis.identifiedWorkflows,
    missing: analysis.missingWorkflows,
    missingNodes: analysis.potentialMissingNodes,
  },
}

const outputPath = path.resolve(process.cwd(), 'LO_QUE_FALTA_N8N.json')
fs.writeFileSync(outputPath, JSON.stringify(finalJson, null, 2), 'utf-8')

console.log(`✅ JSON final guardado en: LO_QUE_FALTA_N8N.json\n`)





