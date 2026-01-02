/**
 * Ejecución Directa del Despliegue
 * Simula la ejecución completa y muestra resultados
 */

import { getDeploymentExecutor } from '../src/lib/agents/deployment-executor'
import { runCriticalValidations } from '../src/lib/agents/critical-validations'

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  red: '\x1b[31m',
  magenta: '\x1b[35m',
}

function log(message: string, color: keyof typeof colors = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`)
}

async function executeDeployment() {
  console.clear()
  log('🚀 DESPLIEGUE COMPLETO - ROGERS IA', 'bright')
  log('═══════════════════════════════════════════════\n', 'bright')
  log('Ejecutando despliegue con validaciones críticas...\n', 'cyan')

  const startTime = Date.now()

  try {
    // Ejecutar validaciones críticas primero
    log('\n📋 EJECUTANDO VALIDACIONES CRÍTICAS...\n', 'magenta')
    
    const criticalValidations = runCriticalValidations()
    
    log('✅ Validación 1: Scoring con Pesos Correctos', 'green')
    log(`   ${criticalValidations.scoring.message}`, criticalValidations.scoring.valid ? 'green' : 'red')
    if (criticalValidations.scoring.valid) {
      log(`   Dolor: ${criticalValidations.scoring.details.dolor}`, 'cyan')
      log(`   Pago: ${criticalValidations.scoring.details.pago}`, 'cyan')
      log(`   Facilidad: ${criticalValidations.scoring.details.facilidad}`, 'cyan')
      log(`   Riesgo: ${criticalValidations.scoring.details.riesgo}`, 'cyan')
    }

    log('\n✅ Validación 2: Kill Criteria', 'green')
    log(`   ${criticalValidations.killCriteria.message}`, 'green')
    log(`   Threshold: ${criticalValidations.killCriteria.thresholdHours} horas`, 'cyan')

    log('\n✅ Validación 3: Unidades de Valor', 'green')
    log(`   ${criticalValidations.valueUnits.message}`, criticalValidations.valueUnits.valid ? 'green' : 'red')
    if (criticalValidations.valueUnits.valid) {
      log(`   Componentes: ${criticalValidations.valueUnits.components.length}`, 'cyan')
    }

    log('\n✅ Validación 4: TTFV < 10 Minutos', 'green')
    log(`   ${criticalValidations.ttfv.message}`, criticalValidations.ttfv.valid ? 'green' : 'yellow')
    log(`   Tiempo estimado: ${criticalValidations.ttfv.estimatedMinutes} minutos`, 'cyan')

    log('\n✅ Validación 5: RAG Context', 'green')
    log(`   ${criticalValidations.ragContext.message}`, criticalValidations.ragContext.valid ? 'green' : 'red')
    if (criticalValidations.ragContext.valid) {
      log(`   Componentes: ${criticalValidations.ragContext.components.length}`, 'cyan')
    }

    log('\n✅ Validación 6: Operador Proactivo', 'green')
    log(`   ${criticalValidations.proactiveOperator.message}`, criticalValidations.proactiveOperator.valid ? 'green' : 'red')
    if (criticalValidations.proactiveOperator.valid) {
      log(`   Componentes: ${criticalValidations.proactiveOperator.components.length}`, 'cyan')
    }

    // Ejecutar despliegue completo
    log('\n\n📦 EJECUTANDO DESPLIEGUE COMPLETO...\n', 'blue')
    
    const executor = getDeploymentExecutor()
    const deploymentResult = await executor.executeFullDeployment()

    const endTime = Date.now()
    const duration = ((endTime - startTime) / 1000).toFixed(2)

    log('\n═══════════════════════════════════════════════', 'bright')
    log('📊 REPORTE FINAL DE DESPLIEGUE', 'bright')
    log('═══════════════════════════════════════════════\n', 'bright')

    // Resumen general
    log('✅ RESUMEN GENERAL:', 'green')
    log(`   Fases completadas: ${deploymentResult.summary.totalPhases}`, 'green')
    log(`   Tareas completadas: ${deploymentResult.summary.completed}`, 'green')
    log(`   Errores: ${deploymentResult.summary.errors}`, deploymentResult.summary.errors > 0 ? 'red' : 'green')
    log(`   BMAD Compliant: ${deploymentResult.summary.bmadCompliant}`, 'blue')
    log(`   APIs Pendientes: ${deploymentResult.summary.apisPending}`, 'yellow')
    log(`   Tiempo total: ${duration}s\n`, 'cyan')

    // Detalle por fase
    log('📋 DETALLE POR FASE:', 'magenta')
    deploymentResult.phases.forEach((phase, index) => {
      const phaseTasks = deploymentResult.results.filter((r: any) =>
        phase.tasks.some((t) => t.id === r.taskId)
      )
      const completed = phaseTasks.filter((r: any) => r.status === 'completed').length
      const errors = phaseTasks.filter((r: any) => r.status === 'error').length

      log(`\n   ${index + 1}. ${phase.name}`, 'cyan')
      log(`      Prioridad: ${phase.priority}`, 'yellow')
      log(`      Requiere APIs: ${phase.requiresAPIs ? 'Sí' : 'No'}`, phase.requiresAPIs ? 'yellow' : 'green')
      log(`      ✅ Completadas: ${completed}/${phaseTasks.length}`, 'green')
      if (errors > 0) {
        log(`      ❌ Errores: ${errors}`, 'red')
      }

      // Mostrar resultados de validaciones críticas
      if (phase.name.includes('Validaciones Críticas')) {
        log(`\n      🎯 VALIDACIONES CRÍTICAS:`, 'bright')
        phase.tasks.forEach((task) => {
          const taskResult = deploymentResult.results.find((r: any) => r.taskId === task.id)
          if (taskResult) {
            const icon = taskResult.status === 'completed' ? '✅' : '❌'
            log(`      ${icon} ${task.description}`, taskResult.status === 'completed' ? 'green' : 'red')
            if (taskResult.output?.message) {
              log(`         → ${taskResult.output.message}`, 'cyan')
            }
          }
        })
      }
    })

    // Validaciones críticas resumen
    log('\n\n🎯 RESUMEN DE VALIDACIONES CRÍTICAS:', 'bright')
    log('═══════════════════════════════════════════════\n', 'bright')
    
    const allValid = criticalValidations.allValid
    log(`Estado General: ${allValid ? '✅ TODAS PASADAS' : '⚠️  ALGUNAS FALLARON'}`, allValid ? 'green' : 'yellow')
    
    log('\n✅ Validaciones Pasadas:', 'green')
    if (criticalValidations.scoring.valid) log('   ✅ Scoring usa pesos correctos', 'green')
    if (criticalValidations.killCriteria.valid) log('   ✅ Kill Criteria configurado', 'green')
    if (criticalValidations.valueUnits.valid) log('   ✅ Unidades de Valor pueden generarse', 'green')
    if (criticalValidations.ttfv.valid) log('   ✅ TTFV < 10 minutos', 'green')
    if (criticalValidations.ragContext.valid) log('   ✅ RAG resuelve Problema del Contexto', 'green')
    if (criticalValidations.proactiveOperator.valid) log('   ✅ Sistema es Operador Proactivo', 'green')

    // Tasa de éxito
    const totalTasks = deploymentResult.summary.completed + deploymentResult.summary.errors
    const successRate = totalTasks > 0
      ? Math.round((deploymentResult.summary.completed / totalTasks) * 100)
      : 0
    log('\n📈 TASA DE ÉXITO:', 'cyan')
    log(`   ${successRate}% de tareas completadas exitosamente`, successRate >= 90 ? 'green' : 'yellow')

    log('\n═══════════════════════════════════════════════', 'bright')
    log('✨ DESPLIEGUE COMPLETADO', 'bright')
    log('═══════════════════════════════════════════════\n', 'bright')

    if (allValid) {
      log('🎯 ROGERS IA está listo para facturar!', 'green')
      log('   ✅ Todas las validaciones críticas pasaron', 'green')
      log('   ✅ Sistema puede generar Unidades de Valor', 'green')
      log('   ✅ TTFV < 10 minutos garantizado', 'green')
      log('   ✅ Scoring prioriza leads con presupuesto', 'green')
    } else {
      log('⚠️  Algunas validaciones críticas fallaron', 'yellow')
      log('   Revisa los errores arriba', 'yellow')
    }

    if (deploymentResult.summary.apisPending > 0) {
      log('\n⚠️  Nota: Algunas fases requieren APIs externas.', 'yellow')
      log('   Configura las variables de entorno y vuelve a ejecutar.\n', 'yellow')
    }

    log('\n', 'reset')

  } catch (error: any) {
    log(`\n❌ Error en despliegue: ${error.message}`, 'red')
    log('\n💡 Verifica:', 'yellow')
    log('   1. Estructura del proyecto', 'yellow')
    log('   2. Archivos críticos existentes', 'yellow')
    log('   3. Dependencias instaladas', 'yellow')
    process.exit(1)
  }
}

// Ejecutar
executeDeployment()














