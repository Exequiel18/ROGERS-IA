/**
 * Script de Construcción Autónoma
 * Ejecuta la construcción completa de ROGERS IA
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
}

function log(message: string, color: keyof typeof colors = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`)
}

async function main() {
  console.clear()
  log('🏗️  CONSTRUCCIÓN AUTÓNOMA - ROGERS IA', 'bright')
  log('═══════════════════════════════════════════════\n', 'bright')

  const builder = getAutoBuilder()

  log('🚀 Iniciando construcción...\n', 'cyan')

  const startTime = Date.now()

  try {
    const result = await builder.buildComplete()

    const endTime = Date.now()
    const duration = ((endTime - startTime) / 1000).toFixed(2)

    log('\n📊 REPORTE FINAL', 'bright')
    log('═══════════════════════════════════════════════\n', 'bright')

    log(`✅ Fases completadas: ${result.phases.length}`, 'green')
    log(`✅ Tareas totales: ${result.report.totalTasks}`, 'green')
    log(`✅ Completadas: ${result.report.completed}`, 'green')
    log(`❌ Errores: ${result.report.errors}`, result.report.errors > 0 ? 'red' : 'green')
    log(`📏 BMAD Compliant: ${result.report.bmadCompliant}/${result.report.totalTasks}`, 'blue')
    log(`⏱️  Tiempo total: ${duration}s`, 'cyan')
    log(
      `📈 Tasa de éxito: ${Math.round((result.report.completed / result.report.totalTasks) * 100)}%`,
      'cyan'
    )

    log('\n📋 Fases Ejecutadas:', 'bright')
    result.phases.forEach((phase, index) => {
      const phaseResults = result.results.filter((r: any) =>
        r.taskId.startsWith(`build-${index + 1}`)
      )
      const completed = phaseResults.filter((r: any) => r.status === 'completed').length
      log(`   ${index + 1}. ${phase.name} - ${completed}/${phaseResults.length} tareas`, 'green')
    })

    log('\n✨ ROGERS IA construido exitosamente!', 'bright')
    log('   Los agentes han completado su trabajo.\n', 'green')
  } catch (error: any) {
    log(`\n❌ Error: ${error.message}`, 'red')
    process.exit(1)
  }
}

main()














