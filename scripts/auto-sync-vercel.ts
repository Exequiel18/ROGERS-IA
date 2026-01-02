/**
 * Script de sincronización automática con Vercel
 * Ejecuta: tsx scripts/auto-sync-vercel.ts
 * 
 * Este script:
 * 1. Detecta cambios en el código
 * 2. Crea deployment en Vercel
 * 3. Monitorea el deployment
 * 4. Soluciona errores automáticamente
 */

import { getVercelAutoSync } from '../src/lib/integrations/vercel/auto-sync'

const PROJECT_ID = 'prj_AUjtJJtl3Z1igsUWU6NLYGJ59zJU'

async function main() {
  console.log('🔄 Iniciando sincronización automática con Vercel...\n')

  // Verificar tokens
  if (!process.env.VERCEL_API_TOKEN) {
    console.error('❌ Error: VERCEL_API_TOKEN no está configurado')
    process.exit(1)
  }

  console.log(`📦 Proyecto ID: ${PROJECT_ID}\n`)

  const sync = getVercelAutoSync(PROJECT_ID)

  // Sincronizar cambios
  console.log('🚀 Creando deployment...')
  const result = await sync.syncChanges()

  if (result.success) {
    console.log('✅ Sincronización exitosa!')
    console.log(`   Deployment ID: ${result.deploymentId}`)
    console.log(`   URL: ${result.url}\n`)
    console.log('🎉 Proyecto desplegado y funcionando!')
  } else {
    console.error('❌ Error en sincronización:')
    console.error(`   ${result.message}\n`)
    
    if (result.deploymentId) {
      console.log('🔍 Analizando errores...')
      const status = await sync.getDeploymentStatus(result.deploymentId)
      const logs = await sync.getDeploymentLogs(result.deploymentId)
      
      console.log(`   Estado: ${status.state}`)
      console.log(`   Ready State: ${status.readyState}`)
      
      if (status.error) {
        console.log(`   Error: ${status.error.message}`)
      }
      
      if (logs.length > 0) {
        console.log('\n   Últimos logs:')
        logs.slice(-5).forEach((log) => {
          console.log(`   ${log}`)
        })
      }
    }
    
    process.exit(1)
  }
}

main().catch((error) => {
  console.error('❌ Error fatal:', error)
  process.exit(1)
})












