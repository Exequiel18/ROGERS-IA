/**
 * Script para crear y desplegar Rogers IA en Vercel
 * Ejecuta: tsx scripts/deploy-to-vercel.ts
 */

import { getVercelProjectCreator } from '../src/lib/integrations/vercel/project-creator'
import { getVercelAPIClient } from '../src/lib/integrations/vercel/api-client'

async function main() {
  console.log('🚀 Iniciando despliegue de Rogers IA en Vercel...\n')

  // Verificar tokens
  if (!process.env.VERCEL_API_TOKEN) {
    console.error('❌ Error: VERCEL_API_TOKEN no está configurado')
    console.log('   Configura las variables de entorno primero')
    process.exit(1)
  }

  console.log('✅ Tokens configurados\n')

  // 1. Crear o verificar proyecto
  console.log('📦 Creando/verificando proyecto en Vercel...')
  const creator = getVercelProjectCreator()
  const projectResult = await creator.setupRogersIA()

  if (!projectResult.success) {
    console.error(`❌ Error: ${projectResult.message}`)
    process.exit(1)
  }

  console.log(`✅ ${projectResult.message}`)
  if (projectResult.projectId) {
    console.log(`   Project ID: ${projectResult.projectId}`)
  }
  if (projectResult.url) {
    console.log(`   URL: ${projectResult.url}\n`)
  }

  // 2. Verificar proyectos disponibles
  console.log('🔍 Verificando proyectos disponibles...')
  const client = getVercelAPIClient()
  const projects = await client.getProjects()
  console.log(`✅ Encontrados ${projects.length} proyectos en tu cuenta\n`)

  // 3. Descubrir APIs disponibles
  console.log('🔍 Descubriendo APIs disponibles en otros proyectos...')
  try {
    const apis = await client.discoverAPIs()
    console.log(`✅ Encontradas ${apis.length} APIs disponibles`)
    for (const api of apis) {
      console.log(`   - ${api.projectName}: ${api.endpoints.length} endpoints`)
    }
    console.log('')
  } catch (error: any) {
    console.warn(`⚠️  No se pudieron descubrir APIs: ${error.message}\n`)
  }

  // 4. Resumen final
  console.log('🎉 Despliegue completado!\n')
  console.log('📋 Próximos pasos:')
  console.log('   1. Conectar repositorio Git en Vercel Dashboard')
  console.log('   2. Configurar variables de entorno adicionales')
  console.log('   3. Hacer primer deployment')
  console.log('   4. Verificar cron jobs en Settings → Cron Jobs')
  console.log('   5. Probar endpoints:')
  if (projectResult.url) {
    console.log(`      - ${projectResult.url}/api/vercel/test`)
    console.log(`      - ${projectResult.url}/api/vercel/discover`)
  }
  console.log('')
}

main().catch((error) => {
  console.error('❌ Error fatal:', error)
  process.exit(1)
})












