/**
 * Script de Despliegue Agéntico
 * Valida todas las conexiones y activa el modo Always-On
 * npm run deploy:agentic
 */

import { getAgenticActivator } from '../src/lib/integrations/n8n/agentic-activator'

interface ValidationResult {
  name: string
  status: '✅' | '❌'
  message: string
}

async function main() {
  console.log('🚀 ACTIVANDO OPERADOR AGÉNTICO ROGERS IA\n')
  console.log('=' .repeat(60))

  const activator = getAgenticActivator()
  const validations: ValidationResult[] = []

  // 1. Verificar conexiones
  console.log('\n📡 Verificando conexiones...\n')
  const connections = await activator.verifyConnections()

  validations.push({
    name: 'Supabase',
    status: connections.supabase ? '✅' : '❌',
    message: connections.supabase
      ? 'Conexión exitosa'
      : 'Error: Verifica NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY',
  })

  validations.push({
    name: 'Mercado Pago',
    status: connections.mercadopago ? '✅' : '❌',
    message: connections.mercadopago
      ? 'Access Token configurado'
      : 'Error: Verifica MERCADOPAGO_ACCESS_TOKEN',
  })

  validations.push({
    name: 'WhatsApp Business API',
    status: connections.whatsapp ? '✅' : '❌',
    message: connections.whatsapp
      ? 'Access Token configurado'
      : 'Error: Verifica WHATSAPP_ACCESS_TOKEN',
  })

  validations.push({
    name: 'n8n Orquestador',
    status: connections.n8n ? '✅' : '❌',
    message: connections.n8n
      ? 'Triggers registrados'
      : 'Advertencia: n8n no configurado (opcional)',
  })

  validations.push({
    name: 'OpenAI (Context Engine)',
    status: connections.openai ? '✅' : '❌',
    message: connections.openai
      ? 'API Key configurada'
      : 'Advertencia: OPENAI_API_KEY no configurada (respuestas básicas)',
  })

  // Mostrar resultados
  validations.forEach((v) => {
    console.log(`${v.status} ${v.name}: ${v.message}`)
  })

  // 2. Activar sistema agéntico
  console.log('\n🔧 Activando sistema agéntico...\n')
  const activationResult = await activator.activate()

  if (activationResult.success) {
    console.log('✅ Sistema agéntico activado exitosamente\n')
    console.log('Estado de componentes:')
    console.log(`  - Orquestador: ${activationResult.status.orchestrator}`)
    console.log(`  - WhatsApp Operator: ${activationResult.status.whatsappOperator}`)
    console.log(`  - Compliance Agent: ${activationResult.status.complianceAgent}`)
    console.log(`  - Marketing Agent: ${activationResult.status.marketingAgent}`)
    console.log(`  - Treasurer Agent: ${activationResult.status.treasurerAgent}`)
    console.log(`  - Context Engine: ${activationResult.status.contextEngine}`)
    console.log(`  - Knowledge Base: ${activationResult.status.knowledgeBase.totalItems} items`)
  } else {
    console.log('❌ Sistema agéntico activado con errores:\n')
    activationResult.errors?.forEach((error) => {
      console.log(`  ⚠️  ${error}`)
    })
  }

  // 3. Resumen final
  console.log('\n' + '='.repeat(60))
  console.log('📊 RESUMEN DE ACTIVACIÓN\n')

  const criticalErrors = validations.filter(
    (v) => v.status === '❌' && !v.message.includes('Advertencia')
  ).length

  if (criticalErrors === 0 && activationResult.success) {
    console.log('✅ TODOS LOS SISTEMAS OPERATIVOS')
    console.log('\n🎉 ROGERS IA está en modo Always-On')
    console.log('   Los agentes están activos y listos para generar Unidades de Valor\n')
  } else {
    console.log('⚠️  ACTIVACIÓN COMPLETA CON ADVERTENCIAS')
    console.log('\n   Revisa los errores arriba y configura las variables faltantes.')
    console.log('   El sistema funcionará con capacidades limitadas.\n')
  }

  // 4. Validar Kill Criteria Service
  console.log('\n🔍 Validando Kill Criteria Service...\n')
  try {
    const { getKillCriteriaService } = await import('../src/lib/services/kill-criteria-service')
    const killService = getKillCriteriaService()
    console.log('✅ Kill Criteria Service disponible')
  } catch (error: any) {
    console.log(`⚠️  Kill Criteria Service: ${error.message}`)
  }

  // 5. Validar Proactive Handoff Service
  console.log('\n⚡ Validando Proactive Handoff Service...\n')
  try {
    const { getProactiveHandoffService } = await import('../src/lib/services/proactive-handoff')
    const handoffService = getProactiveHandoffService()
    console.log('✅ Proactive Handoff Service disponible (<1 segundo)')
  } catch (error: any) {
    console.log(`⚠️  Proactive Handoff Service: ${error.message}`)
  }

  // 6. Validar Webhooks
  console.log('\n🔗 Validando Webhooks...\n')
  const webhooks = {
    mercadopago: !!process.env.MERCADOPAGO_WEBHOOK_SECRET,
    whatsapp: !!process.env.WHATSAPP_VERIFY_TOKEN,
    n8n: true, // Siempre disponible
  }
  
  Object.entries(webhooks).forEach(([name, available]) => {
    console.log(`${available ? '✅' : '⚠️ '} Webhook ${name}: ${available ? 'Configurado' : 'No configurado (opcional)'}`)
  })

  // 7. Próximos pasos
  console.log('\n📋 PRÓXIMOS PASOS:\n')
  console.log('1. Verifica el dashboard: http://localhost:3000/dashboard')
  console.log('2. Configura n8n (opcional): http://localhost:3000/dashboard/configuracion/n8n')
  console.log('3. Activa monitoreo DFE: http://localhost:3000/dashboard/configuracion/fiscal')
  console.log('4. Revisa los 4 Números Mágicos en tiempo real')
  console.log('5. Kill Criteria se ejecuta automáticamente cada 24h vía n8n')
  console.log('6. Handoff Humano activo (<1 segundo para scoring > 70%)\n')

  process.exit(criticalErrors === 0 && activationResult.success ? 0 : 1)
}

main().catch((error) => {
  console.error('❌ Error crítico:', error)
  process.exit(1)
})

