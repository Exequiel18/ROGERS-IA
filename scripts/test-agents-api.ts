/**
 * Script de prueba para ejecutar la construcción vía API
 * Uso: npx tsx scripts/test-agents-api.ts
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

async function testConstructionAPI() {
  console.log('🏗️  Probando API de Construcción')
  console.log('================================\n')

  try {
    // Test 1: Verificar estado
    console.log('1️⃣ Verificando estado del sistema...')
    const statusResponse = await fetch(`${API_BASE_URL}/api/agents/construction`, {
      method: 'GET',
    })

    if (!statusResponse.ok) {
      throw new Error(`Error en GET: ${statusResponse.statusText}`)
    }

    const status = await statusResponse.json()
    console.log('✅ Estado:', status)
    console.log(`   - Agentes disponibles: ${status.agentsAvailable?.length || 0}`)
    console.log(`   - Tareas en cola: ${status.tasksInQueue || 0}\n`)

    // Test 2: Ejecutar construcción completa
    console.log('2️⃣ Ejecutando construcción completa...')
    const constructionResponse = await fetch(`${API_BASE_URL}/api/agents/construction`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!constructionResponse.ok) {
      const errorText = await constructionResponse.text()
      throw new Error(`Error en POST: ${constructionResponse.statusText}\n${errorText}`)
    }

    const result = await constructionResponse.json()
    
    console.log('✅ Construcción completada!\n')
    console.log('📊 Reporte:')
    console.log(`   - Total de tareas: ${result.report?.totalTasks || 0}`)
    console.log(`   - Completadas: ${result.report?.completed || 0}`)
    console.log(`   - Errores: ${result.report?.errors || 0}`)
    console.log(`   - BMAD Compliant: ${result.report?.bmadCompliant || 0}`)
    console.log(`   - Tasa de éxito: ${result.summary?.successRate || 'N/A'}\n`)

    // Análisis por fase
    if (result.analysis) {
      console.log('📋 Análisis por Fase:')
      if (result.analysis.phase1) {
        console.log(`   - Fase 1 (Infraestructura): ${result.analysis.phase1.length} tareas`)
      }
      if (result.analysis.phase2) {
        console.log(`   - Fase 2 (Features): ${result.analysis.phase2.length} tareas`)
      }
      if (result.analysis.phase3) {
        console.log(`   - Fase 3 (Integraciones): ${result.analysis.phase3.length} tareas`)
      }
      if (result.analysis.phase4) {
        console.log(`   - Fase 4 (Marketing): ${result.analysis.phase4.length} tareas`)
      }
      console.log()
    }

    // Mostrar errores si hay
    if (result.report?.errors > 0) {
      console.log('⚠️  Errores encontrados:')
      const errors = result.results?.filter((r: any) => r.status === 'error') || []
      for (const error of errors) {
        console.log(`   - ${error.taskId}: ${error.error}`)
      }
      console.log()
    }

    console.log('✨ Prueba completada exitosamente!\n')

  } catch (error: any) {
    console.error('❌ Error:', error.message)
    console.error('\n💡 Asegúrate de que:')
    console.error('   1. El servidor Next.js esté corriendo (npm run dev)')
    console.error('   2. La URL base sea correcta:', API_BASE_URL)
    console.error('   3. Las variables de entorno estén configuradas')
    process.exit(1)
  }
}

// Ejecutar
testConstructionAPI()














