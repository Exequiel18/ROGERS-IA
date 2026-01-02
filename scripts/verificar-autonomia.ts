#!/usr/bin/env tsx
/**
 * Script de Verificación de Autonomía
 * Verifica qué falta para que el sistema quede 100% autónomo
 */

import { existsSync, readFileSync } from 'fs'
import { join } from 'path'

interface Verificacion {
  nombre: string
  estado: 'ok' | 'falta' | 'desconocido'
  prioridad: 'alta' | 'media' | 'baja'
  mensaje: string
}

const verificaciones: Verificacion[] = []

// 1. Verificar .env.local
const envLocalPath = join(process.cwd(), '.env.local')
if (existsSync(envLocalPath)) {
  const envContent = readFileSync(envLocalPath, 'utf-8')
  
  const variablesCriticas = [
    'OPENAI_API_KEY',
    'NEXT_PUBLIC_SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY',
    'MERCADOPAGO_ACCESS_TOKEN',
  ]
  
  const variablesOpcionales = [
    'N8N_API_URL',
    'WHATSAPP_ACCESS_TOKEN',
    'AFIP_CUIT',
  ]
  
  const criticasFaltantes = variablesCriticas.filter(v => !envContent.includes(v))
  const opcionalesFaltantes = variablesOpcionales.filter(v => !envContent.includes(v))
  
  if (criticasFaltantes.length === 0) {
    verificaciones.push({
      nombre: 'Variables de Entorno Críticas',
      estado: 'ok',
      prioridad: 'alta',
      mensaje: '✅ Todas las variables críticas configuradas'
    })
  } else {
    verificaciones.push({
      nombre: 'Variables de Entorno Críticas',
      estado: 'falta',
      prioridad: 'alta',
      mensaje: `❌ Faltan: ${criticasFaltantes.join(', ')}`
    })
  }
  
  if (opcionalesFaltantes.length > 0) {
    verificaciones.push({
      nombre: 'Variables de Entorno Opcionales',
      estado: 'falta',
      prioridad: 'baja',
      mensaje: `⚠️ Opcionales faltantes: ${opcionalesFaltantes.join(', ')}`
    })
  }
} else {
  verificaciones.push({
    nombre: 'Variables de Entorno',
    estado: 'falta',
    prioridad: 'alta',
    mensaje: '❌ Archivo .env.local no existe. Ejecutar: cp env.example .env.local'
  })
}

// 2. Verificar estructura de auth
const authLoginPath = join(process.cwd(), 'src/app/(auth)/login/page.tsx')
const authRegisterPath = join(process.cwd(), 'src/app/(auth)/register/page.tsx')

if (existsSync(authLoginPath) && existsSync(authRegisterPath)) {
  verificaciones.push({
    nombre: 'Autenticación',
    estado: 'ok',
    prioridad: 'media',
    mensaje: '✅ Rutas de autenticación implementadas'
  })
} else {
  verificaciones.push({
    nombre: 'Autenticación',
    estado: 'falta',
    prioridad: 'media',
    mensaje: '❌ Rutas de autenticación no implementadas (login, register)'
  })
}

// 3. Verificar migraciones
const migrationsPath = join(process.cwd(), 'supabase/migrations')
if (existsSync(migrationsPath)) {
  const migrations = [
    '001_initial_schema.sql',
    'ALL_MIGRATIONS_CONSOLIDATED.sql'
  ]
  
  const migrationsExistentes = migrations.filter(m => 
    existsSync(join(migrationsPath, m))
  )
  
  if (migrationsExistentes.length === migrations.length) {
    verificaciones.push({
      nombre: 'Migraciones de Supabase',
      estado: 'ok',
      prioridad: 'alta',
      mensaje: '✅ Archivos de migración existen (verificar ejecución en Supabase)'
    })
  } else {
    verificaciones.push({
      nombre: 'Migraciones de Supabase',
      estado: 'desconocido',
      prioridad: 'alta',
      mensaje: '⚠️ Algunas migraciones pueden faltar'
    })
  }
} else {
  verificaciones.push({
    nombre: 'Migraciones de Supabase',
    estado: 'falta',
    prioridad: 'alta',
    mensaje: '❌ Carpeta de migraciones no existe'
  })
}

// 4. Verificar componentes críticos
const componentesCriticos = [
  { path: 'src/lib/ai/context-engine.ts', nombre: 'RAG Engine' },
  { path: 'src/lib/services/scoring.ts', nombre: 'Scoring Determinista' },
  { path: 'src/lib/mercadopago/checkout-client.ts', nombre: 'Mercado Pago' },
  { path: 'src/lib/afip/compliance-engine.ts', nombre: 'Escudo Fiscal' },
  { path: 'src/components/dashboard/MagicNumbers.tsx', nombre: 'Dashboard' },
]

componentesCriticos.forEach(comp => {
  const path = join(process.cwd(), comp.path)
  if (existsSync(path)) {
    verificaciones.push({
      nombre: comp.nombre,
      estado: 'ok',
      prioridad: 'alta',
      mensaje: `✅ ${comp.nombre} implementado`
    })
  } else {
    verificaciones.push({
      nombre: comp.nombre,
      estado: 'falta',
      prioridad: 'alta',
      mensaje: `❌ ${comp.nombre} no encontrado`
    })
  }
})

// 5. Verificar landing page
const landingPagePath = join(process.cwd(), 'src/app/page.tsx')
if (existsSync(landingPagePath)) {
  const content = readFileSync(landingPagePath, 'utf-8')
  if (content.includes('Comenzar Ahora') && content.includes('Ver Demo')) {
    verificaciones.push({
      nombre: 'Landing Page',
      estado: 'ok',
      prioridad: 'baja',
      mensaje: '✅ Landing page implementada (verificar navegación de botones)'
    })
  }
}

// Mostrar resultados
console.log('\n🔍 VERIFICACIÓN DE AUTONOMÍA - ROGERS IA\n')
console.log('=' .repeat(60))

const porPrioridad = {
  alta: verificaciones.filter(v => v.prioridad === 'alta'),
  media: verificaciones.filter(v => v.prioridad === 'media'),
  baja: verificaciones.filter(v => v.prioridad === 'baja'),
}

console.log('\n🔴 CRÍTICO (Alta Prioridad):')
porPrioridad.alta.forEach(v => {
  const icon = v.estado === 'ok' ? '✅' : v.estado === 'falta' ? '❌' : '⚠️'
  console.log(`  ${icon} ${v.nombre}: ${v.mensaje}`)
})

console.log('\n🟡 IMPORTANTE (Media Prioridad):')
porPrioridad.media.forEach(v => {
  const icon = v.estado === 'ok' ? '✅' : v.estado === 'falta' ? '❌' : '⚠️'
  console.log(`  ${icon} ${v.nombre}: ${v.mensaje}`)
})

console.log('\n🟢 OPCIONAL (Baja Prioridad):')
porPrioridad.baja.forEach(v => {
  const icon = v.estado === 'ok' ? '✅' : v.estado === 'falta' ? '❌' : '⚠️'
  console.log(`  ${icon} ${v.nombre}: ${v.mensaje}`)
})

// Resumen
const total = verificaciones.length
const ok = verificaciones.filter(v => v.estado === 'ok').length
const falta = verificaciones.filter(v => v.estado === 'falta').length
const desconocido = verificaciones.filter(v => v.estado === 'desconocido').length

console.log('\n' + '='.repeat(60))
console.log('\n📊 RESUMEN:')
console.log(`  Total verificaciones: ${total}`)
console.log(`  ✅ Completadas: ${ok} (${Math.round((ok/total)*100)}%)`)
console.log(`  ❌ Faltantes: ${falta} (${Math.round((falta/total)*100)}%)`)
console.log(`  ⚠️  Desconocidas: ${desconocido} (${Math.round((desconocido/total)*100)}%)`)

const criticasFaltantes = porPrioridad.alta.filter(v => v.estado === 'falta').length
if (criticasFaltantes > 0) {
  console.log(`\n⚠️  ATENCIÓN: ${criticasFaltantes} verificaciones CRÍTICAS faltantes`)
  console.log('   El sistema NO funcionará correctamente sin estas configuraciones.')
}

console.log('\n📋 Próximos pasos:')
console.log('   1. Revisar FALTANTE_AUTONOMIA_COMPLETA.md para detalles')
console.log('   2. Seguir CHECKLIST_AUTONOMIA.md paso a paso')
console.log('   3. Ejecutar: npm run dev para iniciar servidor\n')








