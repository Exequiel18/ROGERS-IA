/**
 * Script de prueba para ejecutar tareas específicas vía API
 * Uso: npx tsx scripts/test-execute-api.ts
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

async function testExecuteAPI() {
  console.log('🚀 Probando API /api/agents/execute')
  console.log('==================================\n')

  // Ejemplo de tareas para ejecutar
  const tasks = [
    {
      id: 'test-task-1',
      agentRole: 'architect' as const,
      description: 'Validar estructura del proyecto',
      priority: 'high' as const,
      metadata: {
        action: 'validate',
      },
    },
    {
      id: 'test-task-2',
      agentRole: 'developer' as const,
      description: 'Verificar conexión con Supabase',
      priority: 'high' as const,
      dependencies: ['test-task-1'],
      metadata: {
        action: 'connect-supabase',
      },
    },
    {
      id: 'test-task-3',
      agentRole: 'compliance' as const,
      description: 'Verificar Wizard Fiscal',
      priority: 'high' as const,
      metadata: {
        action: 'build-wizard',
      },
    },
  ]

  try {
    console.log(`📋 Ejecutando ${tasks.length} tareas...\n`)

    const response = await fetch(`${API_BASE_URL}/api/agents/execute`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ tasks }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Error: ${response.statusText}\n${errorText}`)
    }

    const result = await response.json()

    console.log('✅ Ejecución completada!\n')
    console.log('📊 Reporte:')
    console.log(`   - Total de tareas: ${result.report?.totalTasks || 0}`)
    console.log(`   - Completadas: ${result.report?.completed || 0}`)
    console.log(`   - Errores: ${result.report?.errors || 0}`)
    console.log(`   - BMAD Compliant: ${result.report?.bmadCompliant || 0}\n`)

    // Mostrar resultados detallados
    if (result.results && result.results.length > 0) {
      console.log('📋 Resultados detallados:')
      for (const res of result.results) {
        const statusIcon = res.status === 'completed' ? '✅' : res.status === 'error' ? '❌' : '⏳'
        console.log(`   ${statusIcon} ${res.taskId} (${res.agentRole}): ${res.status}`)
        if (res.error) {
          console.log(`      Error: ${res.error}`)
        }
        if (res.output) {
          console.log(`      Output: ${JSON.stringify(res.output, null, 2).substring(0, 100)}...`)
        }
      }
      console.log()
    }

    console.log('✨ Prueba completada exitosamente!\n')

  } catch (error: any) {
    console.error('❌ Error:', error.message)
    console.error('\n💡 Asegúrate de que:')
    console.error('   1. El servidor Next.js esté corriendo (npm run dev)')
    console.error('   2. La URL base sea correcta:', API_BASE_URL)
    process.exit(1)
  }
}

// Ejecutar
testExecuteAPI()














