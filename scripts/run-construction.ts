/**
 * Script para ejecutar construcción completa desde CLI
 * Uso: npx tsx scripts/run-construction.ts
 */

import { getOrchestrator } from '../src/lib/agents/orchestrator'
import { getFullConstructionPlan } from '../src/lib/agents/construction-plan'

async function main() {
  console.log('🏗️  ROGERS IA - Construcción Autónoma')
  console.log('=====================================\n')

  const orchestrator = getOrchestrator()

  // Obtener plan completo
  const tasks = getFullConstructionPlan()

  console.log(`📋 Plan de Construcción:`)
  console.log(`   - Fase 1 (Infraestructura): ${tasks.filter(t => t.id.startsWith('phase1')).length} tareas`)
  console.log(`   - Fase 2 (Features): ${tasks.filter(t => t.id.startsWith('phase2')).length} tareas`)
  console.log(`   - Fase 3 (Integraciones): ${tasks.filter(t => t.id.startsWith('phase3')).length} tareas`)
  console.log(`   - Fase 4 (Marketing): ${tasks.filter(t => t.id.startsWith('phase4')).length} tareas`)
  console.log(`   - Total: ${tasks.length} tareas\n`)

  console.log('🚀 Desplegando cuadrilla de agentes...\n')

  // Agregar tareas
  orchestrator.addTasks(tasks)

  // Ejecutar
  const startTime = Date.now()
  const results = await orchestrator.executeAll()
  const endTime = Date.now()

  // Generar reporte
  const report = orchestrator.generateReport()

  console.log('\n📊 Reporte de Construcción:')
  console.log('============================')
  console.log(`✅ Tareas completadas: ${report.completed}/${report.totalTasks}`)
  console.log(`❌ Errores: ${report.errors}`)
  console.log(`📏 BMAD Compliant: ${report.bmadCompliant}/${report.totalTasks}`)
  console.log(`⏱️  Tiempo total: ${((endTime - startTime) / 1000).toFixed(2)}s`)
  console.log(`📈 Tasa de éxito: ${Math.round((report.completed / report.totalTasks) * 100)}%\n`)

  // Análisis por fase
  console.log('📋 Análisis por Fase:')
  const phases = ['phase1', 'phase2', 'phase3', 'phase4']
  for (const phase of phases) {
    const phaseResults = results.filter(r => r.taskId.startsWith(phase))
    const completed = phaseResults.filter(r => r.status === 'completed').length
    console.log(`   ${phase}: ${completed}/${phaseResults.length} completadas`)
  }

  console.log('\n✨ Construcción finalizada!\n')

  // Mostrar errores si hay
  const errors = results.filter(r => r.status === 'error')
  if (errors.length > 0) {
    console.log('⚠️  Errores encontrados:')
    for (const error of errors) {
      console.log(`   - ${error.taskId}: ${error.error}`)
    }
  }
}

main().catch(console.error)














