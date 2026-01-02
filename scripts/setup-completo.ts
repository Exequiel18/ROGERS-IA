#!/usr/bin/env tsx
/**
 * Script de Setup Completo - ROGERS IA
 * Ejecuta todos los pasos necesarios para dejar el sistema autónomo
 */

import { existsSync, readFileSync } from 'fs'
import { join } from 'path'
import { execSync } from 'child_process'

interface Paso {
  nombre: string
  ejecutar: () => Promise<boolean> | boolean
  descripcion: string
}

const pasos: Paso[] = []

// Paso 1: Verificar .env.local
pasos.push({
  nombre: 'Variables de Entorno',
  descripcion: 'Verificar que .env.local existe y tiene variables críticas',
  ejecutar: () => {
    const envLocalPath = join(process.cwd(), '.env.local')
    if (!existsSync(envLocalPath)) {
      console.log('❌ .env.local no existe')
      console.log('   Ejecuta: npm run setup:env')
      return false
    }

    const envContent = readFileSync(envLocalPath, 'utf-8')
    const variablesCriticas = [
      'OPENAI_API_KEY',
      'NEXT_PUBLIC_SUPABASE_URL',
      'SUPABASE_SERVICE_ROLE_KEY',
      'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    ]

    const faltantes = variablesCriticas.filter(
      (v) => !envContent.includes(v) || envContent.includes(`${v}=your_`)
    )

    if (faltantes.length > 0) {
      console.log(`❌ Variables faltantes: ${faltantes.join(', ')}`)
      return false
    }

    console.log('✅ Variables de entorno configuradas')
    return true
  },
})

// Paso 2: Verificar Node.js
pasos.push({
  nombre: 'Node.js',
  descripcion: 'Verificar que Node.js está instalado',
  ejecutar: () => {
    try {
      const version = execSync('node --version', { encoding: 'utf-8' }).trim()
      console.log(`✅ Node.js ${version} instalado`)
      return true
    } catch {
      console.log('❌ Node.js no encontrado')
      return false
    }
  },
})

// Paso 3: Verificar dependencias
pasos.push({
  nombre: 'Dependencias',
  descripcion: 'Verificar que node_modules existe',
  ejecutar: () => {
    const nodeModulesPath = join(process.cwd(), 'node_modules')
    if (!existsSync(nodeModulesPath)) {
      console.log('❌ Dependencias no instaladas')
      console.log('   Ejecuta: npm install')
      return false
    }
    console.log('✅ Dependencias instaladas')
    return true
  },
})

// Paso 4: Verificar estructura de archivos
pasos.push({
  nombre: 'Estructura de Archivos',
  descripcion: 'Verificar que componentes críticos existen',
  ejecutar: () => {
    const archivosCriticos = [
      'src/lib/ai/context-engine.ts',
      'src/lib/services/scoring.ts',
      'src/lib/mercadopago/checkout-client.ts',
      'src/app/(auth)/login/page.tsx',
      'src/app/(auth)/register/page.tsx',
      'src/middleware.ts',
    ]

    const faltantes = archivosCriticos.filter(
      (archivo) => !existsSync(join(process.cwd(), archivo))
    )

    if (faltantes.length > 0) {
      console.log(`❌ Archivos faltantes: ${faltantes.length}`)
      return false
    }

    console.log('✅ Estructura de archivos completa')
    return true
  },
})

// Paso 5: Verificar migraciones
pasos.push({
  nombre: 'Migraciones de Supabase',
  descripcion: 'Verificar que archivos de migración existen',
  ejecutar: () => {
    const migrationsPath = join(
      process.cwd(),
      'supabase/migrations/ALL_MIGRATIONS_CONSOLIDATED.sql'
    )
    if (!existsSync(migrationsPath)) {
      console.log('❌ Archivo de migraciones no encontrado')
      return false
    }
    console.log('✅ Archivos de migración encontrados')
    console.log('   ⚠️  IMPORTANTE: Ejecuta las migraciones en Supabase Dashboard')
    return true
  },
})

async function ejecutarSetup() {
  console.log('\n🚀 SETUP COMPLETO - ROGERS IA\n')
  console.log('='.repeat(60))
  console.log()

  const resultados: { nombre: string; ok: boolean }[] = []

  for (const paso of pasos) {
    console.log(`📋 ${paso.nombre}: ${paso.descripcion}`)
    try {
      const resultado = await paso.ejecutar()
      resultados.push({ nombre: paso.nombre, ok: resultado })
    } catch (error: any) {
      console.log(`❌ Error: ${error.message}`)
      resultados.push({ nombre: paso.nombre, ok: false })
    }
    console.log()
  }

  // Resumen
  console.log('='.repeat(60))
  console.log('\n📊 RESUMEN:\n')

  const ok = resultados.filter((r) => r.ok).length
  const total = resultados.length

  resultados.forEach((r) => {
    const icon = r.ok ? '✅' : '❌'
    console.log(`  ${icon} ${r.nombre}`)
  })

  console.log(`\n✅ Completados: ${ok}/${total}`)

  if (ok === total) {
    console.log('\n🎉 ¡Sistema listo para funcionar!')
    console.log('\n📝 Próximos pasos:')
    console.log('   1. Ejecuta migraciones en Supabase Dashboard')
    console.log('   2. Carga datos en knowledge_base: npm run load:business-data <user-id>')
    console.log('   3. Inicia servidor: npm run dev')
    console.log('   4. Abre: http://localhost:3000\n')
  } else {
    console.log('\n⚠️  Hay pasos pendientes. Revisa los errores arriba.\n')
  }
}

ejecutarSetup().catch((error) => {
  console.error('❌ Error crítico:', error)
  process.exit(1)
})








