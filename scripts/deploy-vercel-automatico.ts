/**
 * Script de Deploy Automático a Vercel
 * Ejecuta: tsx scripts/deploy-vercel-automatico.ts
 */

import { execSync } from 'child_process'
import { existsSync, readFileSync } from 'fs'
import { resolve } from 'path'

console.log('🚀 DEPLOY AUTOMÁTICO A VERCEL')
console.log('='.repeat(60))
console.log()

// Verificar que Vercel CLI está instalado
function verificarVercelCLI(): boolean {
  try {
    execSync('vercel --version', { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

// Instalar Vercel CLI si no está
function instalarVercelCLI(): void {
  console.log('📦 Instalando Vercel CLI...')
  try {
    execSync('npm install -g vercel', { stdio: 'inherit' })
    console.log('✅ Vercel CLI instalado')
  } catch (error) {
    console.error('❌ Error instalando Vercel CLI:', error)
    throw error
  }
}

// Verificar build local
function verificarBuild(): boolean {
  console.log('🔍 Verificando build local...')
  try {
    execSync('npm run build', { stdio: 'inherit' })
    console.log('✅ Build exitoso')
    return true
  } catch (error) {
    console.error('❌ Error en build:', error)
    return false
  }
}

// Verificar variables de entorno
function verificarVariablesEntorno(): {
  faltantes: string[]
  configuradas: string[]
} {
  const envPath = resolve(process.cwd(), '.env.local')
  const faltantes: string[] = []
  const configuradas: string[] = []

  const requeridas = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
  ]

  if (existsSync(envPath)) {
    const envContent = readFileSync(envPath, 'utf-8')
    requeridas.forEach((varName) => {
      const regex = new RegExp(`^${varName}=`, 'm')
      if (regex.test(envContent)) {
        configuradas.push(varName)
      } else {
        faltantes.push(varName)
      }
    })
  } else {
    faltantes.push(...requeridas)
  }

  return { faltantes, configuradas }
}

// Hacer deploy a Vercel
function hacerDeploy(): void {
  console.log('🚀 Iniciando deploy a Vercel...')
  console.log()
  console.log('⚠️  IMPORTANTE:')
  console.log('   1. Si es la primera vez, necesitarás hacer login en Vercel')
  console.log('   2. Acepta las opciones por defecto cuando se te pregunte')
  console.log('   3. Las variables de entorno se configurarán después del primer deploy')
  console.log()
  console.log('Presiona Enter para continuar...')
  
  try {
    // Deploy con Vercel CLI
    execSync('vercel --prod', { stdio: 'inherit' })
    console.log('✅ Deploy exitoso')
  } catch (error) {
    console.error('❌ Error en deploy:', error)
    console.log()
    console.log('💡 Si el error es de autenticación:')
    console.log('   1. Ejecuta: vercel login')
    console.log('   2. Luego vuelve a ejecutar este script')
    throw error
  }
}

// Función principal
async function main() {
  try {
    // 1. Verificar Vercel CLI
    if (!verificarVercelCLI()) {
      console.log('⚠️  Vercel CLI no está instalado')
      const respuesta = 'y' // Auto-instalar
      if (respuesta.toLowerCase() === 'y') {
        instalarVercelCLI()
      } else {
        console.log('❌ Vercel CLI es requerido para el deploy')
        process.exit(1)
      }
    }

    // 2. Verificar build
    if (!verificarBuild()) {
      console.log('❌ Build falló. Corrige los errores antes de deployar')
      process.exit(1)
    }

    // 3. Verificar variables de entorno
    const { faltantes, configuradas } = verificarVariablesEntorno()
    if (faltantes.length > 0) {
      console.log('⚠️  Variables de entorno faltantes:')
      faltantes.forEach((v) => console.log(`   - ${v}`))
      console.log()
      console.log('💡 Estas variables se pueden configurar después del deploy en Vercel Dashboard')
      console.log('   Continuando con el deploy...')
    } else {
      console.log('✅ Variables de entorno configuradas')
    }

    // 4. Hacer deploy
    hacerDeploy()

    console.log()
    console.log('='.repeat(60))
    console.log('✅ DEPLOY COMPLETADO')
    console.log()
    console.log('📋 PRÓXIMOS PASOS:')
    console.log('   1. Obtener URL de producción desde Vercel Dashboard')
    console.log('   2. Actualizar NEXT_PUBLIC_APP_URL en Vercel Dashboard')
    console.log('   3. Configurar variables de entorno en Vercel Dashboard')
    console.log('   4. Redeploy para aplicar cambios')
    console.log('   5. Verificar webhooks con: npm run verify:webhooks <URL>')
  } catch (error: any) {
    console.error('❌ Error fatal:', error.message)
    process.exit(1)
  }
}

main()






