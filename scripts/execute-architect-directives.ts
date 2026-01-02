/**
 * Script Maestro: Ejecuta todas las directivas del Lead Architect
 * Ejecuta: tsx scripts/execute-architect-directives.ts
 * 
 * Este script ejecuta todas las directivas críticas para completar el MVP
 * en 72 horas sin preguntar cómo (autonomía total)
 */

import { getLeadArchitect } from '../src/lib/agents/lead-architect'
import { getBillingAutomation } from '../src/lib/services/billing-automation'
import { getLeadSegmentation } from '../src/lib/services/lead-segmentation'
import { getExplorationMilestone } from '../src/lib/services/exploration-milestone'

async function main() {
  console.log('🏗️  Lead Architect - Ejecutando Directivas Maestras...\n')
  console.log('📋 Protocolo: Human-Directed, Agent-Operated\n')

  const architect = getLeadArchitect()

  // Verificar bloqueos de credenciales
  console.log('🔍 Verificando credenciales...')
  const blocks = await architect.checkCredentialBlocks()

  if (blocks.length > 0) {
    console.log('⚠️  BLOQUEADO - Esperando input humano:')
    blocks.forEach((block) => {
      console.log(`   - ${block}`)
    })
    console.log('\n📝 Acción requerida: Configurar credenciales en .env.local o Vercel\n')
    process.exit(1)
  }

  console.log('✅ Todas las credenciales configuradas\n')

  // Directivas críticas
  const directives = [
    {
      task: 'configure_mercadopago_webhook',
      priority: 'critical' as const,
      description: 'Configurar webhook de Mercado Pago',
    },
    {
      task: 'setup_transactional_link',
      priority: 'critical' as const,
      description: 'Vínculo transaccional: Payment → WhatsApp → ROI',
    },
    {
      task: 'implement_lead_segmentation',
      priority: 'high' as const,
      description: 'Segmentación de leads por comportamiento',
    },
    {
      task: 'prepare_exploration_milestone',
      priority: 'high' as const,
      description: 'Infraestructura para Exploration Milestone ($800 USD)',
    },
    {
      task: 'setup_billing_automation',
      priority: 'critical' as const,
      description: 'Sistema de riego automático de facturación',
    },
  ]

  console.log('🚀 Ejecutando directivas...\n')

  const results = []

  for (const directive of directives) {
    console.log(`📦 ${directive.description}...`)
    const result = await architect.executeDirective({
      task: directive.task,
      priority: directive.priority,
    })

    if (result.success && result.completed) {
      console.log(`   ✅ Completado`)
      if (result.nextSteps) {
        result.nextSteps.forEach((step) => {
          console.log(`      - ${step}`)
        })
      }
    } else if (result.blockedBy) {
      console.log(`   ⚠️  Bloqueado: ${result.blockedBy}`)
    } else {
      console.log(`   ❌ Error: ${result.nextSteps?.join(', ')}`)
    }
    console.log('')

    results.push({
      task: directive.task,
      success: result.success,
      completed: result.completed,
      blocked: !!result.blockedBy,
    })
  }

  // Resumen final
  console.log('='.repeat(50))
  console.log('📊 RESUMEN DE EJECUCIÓN\n')

  const completed = results.filter((r) => r.completed).length
  const blocked = results.filter((r) => r.blocked).length
  const failed = results.filter((r) => !r.success && !r.blocked).length

  console.log(`✅ Completadas: ${completed}/${results.length}`)
  if (blocked > 0) {
    console.log(`⚠️  Bloqueadas: ${blocked}`)
  }
  if (failed > 0) {
    console.log(`❌ Fallidas: ${failed}`)
  }

  console.log('\n🎯 PRÓXIMOS PASOS:\n')

  if (completed === results.length) {
    console.log('✅ Todas las directivas ejecutadas exitosamente')
    console.log('🚀 Sistema de riego automático de facturación ACTIVO')
    console.log('\n📋 El sistema ahora:')
    console.log('   - Procesa pagos automáticamente')
    console.log('   - Envía confirmaciones por WhatsApp')
    console.log('   - Actualiza ROI en tiempo real')
    console.log('   - Segmenta leads automáticamente')
    console.log('   - Genera propuestas de Exploration Milestone')
    console.log('\n🎉 MVP de ventas operativo en 72 horas\n')
  } else {
    console.log('⚠️  Algunas directivas requieren atención')
    if (blocked > 0) {
      console.log('   - Configurar credenciales faltantes')
    }
    if (failed > 0) {
      console.log('   - Revisar errores y reintentar')
    }
  }

  console.log('='.repeat(50) + '\n')
}

main().catch((error) => {
  console.error('❌ Error fatal:', error)
  process.exit(1)
})












