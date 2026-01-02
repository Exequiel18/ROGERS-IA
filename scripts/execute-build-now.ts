/**
 * Ejecución Inmediata de Construcción
 * Los agentes construyen ROGERS IA ahora mismo
 */

import { getAutoBuilder } from '../src/lib/agents/auto-builder'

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

async function executeBuild() {
  console.clear()
  log('🚀 CONSTRUCCIÓN AUTÓNOMA - ROGERS IA', 'bright')
  log('═══════════════════════════════════════════════\n', 'bright')
  log('Los agentes están construyendo el sistema de principio a fin...\n', 'cyan')

  const builder = getAutoBuilder()
  const startTime = Date.now()

  try {
    log('📦 Iniciando construcción...\n', 'blue')

    const result = await builder.buildComplete()

    const endTime = Date.now()
    const duration = ((endTime - startTime) / 1000).toFixed(2)

    log('\n═══════════════════════════════════════════════', 'bright')
    log('📊 REPORTE FINAL DE CONSTRUCCIÓN', 'bright')
    log('═══════════════════════════════════════════════\n', 'bright')

    // Resumen general
    log('✅ RESUMEN GENERAL:', 'green')
    log(`   Fases completadas: ${result.phases.length}/5`, 'green')
    log(`   Tareas totales: ${result.report.totalTasks}`, 'green')
    log(`   Completadas: ${result.report.completed}`, 'green')
    log(`   Errores: ${result.report.errors}`, result.report.errors > 0 ? 'red' : 'green')
    log(`   BMAD Compliant: ${result.report.bmadCompliant}/${result.report.totalTasks}`, 'blue')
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
      log(`      ${phase.description}`, 'yellow')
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
        }
      })
    })

    // Archivos creados/modificados
    const allFiles = result.results
      .flatMap((r: any) => r.filesCreated || [])
      .filter((f: string) => f)

    if (allFiles.length > 0) {
      log('\n📁 ARCHIVOS VERIFICADOS/CREADOS:', 'magenta')
      allFiles.forEach((file: string) => {
        log(`   ✓ ${file}`, 'green')
      })
    }

    // Validación BMAD
    log('\n📏 VALIDACIÓN BMAD:', 'blue')
    const bmadRate = Math.round((result.report.bmadCompliant / result.report.totalTasks) * 100)
    log(`   Compliance Rate: ${bmadRate}%`, bmadRate === 100 ? 'green' : 'yellow')
    if (bmadRate === 100) {
      log('   ✅ Todos los archivos cumplen con BMAD (< 500 líneas)', 'green')
    }

    // Tasa de éxito
    const successRate = Math.round((result.report.completed / result.report.totalTasks) * 100)
    log('\n📈 TASA DE ÉXITO:', 'cyan')
    log(`   ${successRate}% de tareas completadas exitosamente`, successRate >= 90 ? 'green' : 'yellow')

    // Errores si hay
    const errors = result.results.filter((r: any) => r.status === 'error')
    if (errors.length > 0) {
      log('\n⚠️  ERRORES ENCONTRADOS:', 'red')
      errors.forEach((error: any) => {
        log(`   - ${error.taskId}: ${error.error}`, 'red')
      })
    }

    log('\n═══════════════════════════════════════════════', 'bright')
    log('✨ CONSTRUCCIÓN COMPLETADA', 'bright')
    log('═══════════════════════════════════════════════\n', 'bright')

    log('🎯 ROGERS IA está listo para generar Unidades de Valor!', 'green')
    log('\n', 'reset')

  } catch (error: any) {
    log(`\n❌ Error en construcción: ${error.message}`, 'red')
    log('\n💡 Verifica:', 'yellow')
    log('   1. Variables de entorno configuradas', 'yellow')
    log('   2. Supabase configurado', 'yellow')
    log('   3. Dependencias instaladas (npm install)', 'yellow')
    process.exit(1)
  }
}

// Ejecutar
executeBuild()














