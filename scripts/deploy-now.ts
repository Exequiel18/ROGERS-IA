/**
 * Ejecución Inmediata de Despliegue
 * Los agentes ejecutan todo lo planificado
 */

import { getDeploymentExecutor } from '../src/lib/agents/deployment-executor'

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
  log('Los agentes ejecutarán todo lo planificado...\n', 'cyan')
  log('Priorizando tareas sin APIs, dejando integraciones para el final.\n', 'yellow')

  const executor = getDeploymentExecutor()
  const startTime = Date.now()

  try {
    log('📦 Iniciando despliegue...\n', 'blue')

    const result = await executor.executeFullDeployment()

    const endTime = Date.now()
    const duration = ((endTime - startTime) / 1000).toFixed(2)

    log('\n═══════════════════════════════════════════════', 'bright')
    log('📊 REPORTE FINAL DE DESPLIEGUE', 'bright')
    log('═══════════════════════════════════════════════\n', 'bright')

    // Resumen general
    log('✅ RESUMEN GENERAL:', 'green')
    log(`   Fases completadas: ${result.summary.totalPhases}`, 'green')
    log(`   Tareas completadas: ${result.summary.completed}`, 'green')
    log(`   Errores: ${result.summary.errors}`, result.summary.errors > 0 ? 'red' : 'green')
    log(`   BMAD Compliant: ${result.summary.bmadCompliant}`, 'blue')
    log(`   APIs Pendientes: ${result.summary.apisPending}`, 'yellow')
    log(`   Tiempo total: ${duration}s\n`, 'cyan')

    // Detalle por fase
    log('📋 DETALLE POR FASE:', 'magenta')
    result.phases.forEach((phase, index) => {
      const phaseTasks = result.results.filter((r: any) =>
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

      // Mostrar resultados de cada tarea
      phase.tasks.forEach((task) => {
        const taskResult = result.results.find((r: any) => r.taskId === task.id)
        if (taskResult) {
          const icon = taskResult.status === 'completed' ? '✅' : '❌'
          log(`      ${icon} ${task.description}`, taskResult.status === 'completed' ? 'green' : 'red')
          if (taskResult.error) {
            log(`         Error: ${taskResult.error}`, 'red')
          }
        }
      })
    })

    // APIs pendientes
    if (result.summary.apisPending > 0) {
      log('\n⚠️  APIS PENDIENTES:', 'yellow')
      log(`   ${result.summary.apisPending} fases requieren configuración de APIs`, 'yellow')
      log('   Estas se ejecutarán al final cuando las APIs estén configuradas', 'yellow')
    }

    // Validación BMAD
    log('\n📏 VALIDACIÓN BMAD:', 'blue')
    log(`   ${result.summary.bmadCompliant} archivos cumplen con BMAD`, 'green')

    // Tasa de éxito
    const totalTasks = result.summary.completed + result.summary.errors
    const successRate = totalTasks > 0
      ? Math.round((result.summary.completed / totalTasks) * 100)
      : 0
    log('\n📈 TASA DE ÉXITO:', 'cyan')
    log(`   ${successRate}% de tareas completadas exitosamente`, successRate >= 90 ? 'green' : 'yellow')

    log('\n═══════════════════════════════════════════════', 'bright')
    log('✨ DESPLIEGUE COMPLETADO', 'bright')
    log('═══════════════════════════════════════════════\n', 'bright')

    if (result.summary.apisPending > 0) {
      log('⚠️  Nota: Algunas fases requieren APIs externas.', 'yellow')
      log('   Configura las variables de entorno y vuelve a ejecutar.\n', 'yellow')
    } else {
      log('🎯 ROGERS IA está completamente desplegado!', 'green')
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














