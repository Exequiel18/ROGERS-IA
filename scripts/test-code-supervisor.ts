/**
 * Script de prueba para el Supervisor de Código
 * Ejecuta: tsx scripts/test-code-supervisor.ts
 */

import { getCodeSupervisor } from '../src/lib/agents/code-supervisor'
import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'

// Cargar variables de entorno
const envPath = resolve(process.cwd(), '.env.local')
if (existsSync(envPath)) {
  const envFile = readFileSync(envPath, 'utf-8')
  envFile.split('\n').forEach((line) => {
    const match = line.match(/^([^#=]+)=(.*)$/)
    if (match) {
      const key = match[1].trim()
      const value = match[2].trim().replace(/^["']|["']$/g, '')
      if (!process.env[key]) {
        process.env[key] = value
      }
    }
  })
}

async function testSupervisor() {
  console.log('🧪 PRUEBA DEL SUPERVISOR DE CÓDIGO\n')
  console.log('='.repeat(60) + '\n')

  const supervisor = getCodeSupervisor()

  // Test 1: Código válido
  console.log('1️⃣ Test: Código válido (debería aprobar)\n')
  const validCode = `
export function PaymentButton() {
  return (
    <button className="h-12 w-12 bg-[#121212] text-white px-4 py-3">
      Pagar
    </button>
  )
}
`
  const result1 = await supervisor.superviseCode({
    code: validCode,
    filePath: 'src/components/PaymentButton.tsx',
    context: { action: 'save' },
  })

  console.log(`   Veredicto: ${result1.verdict.toUpperCase()}`)
  console.log(`   Aprobado: ${result1.approved ? '✅' : '❌'}`)
  console.log(`   Score Arquitectura: ${result1.agents.architecture.score}/100`)
  console.log(`   Score Fiscal: ${result1.agents.fiscal.score}/100`)
  console.log(`   Score UX: ${result1.agents.ux.score}/100`)
  if (result1.criticalIssues.length > 0) {
    console.log(`   Issues críticos: ${result1.criticalIssues.length}`)
  }
  console.log()

  // Test 2: Código con negro puro (debería rechazar)
  console.log('2️⃣ Test: Código con negro puro #000000 (debería rechazar)\n')
  const blackCode = `
export function Button() {
  return <button style={{ backgroundColor: '#000000' }}>Click</button>
}
`
  const result2 = await supervisor.superviseCode({
    code: blackCode,
    filePath: 'src/components/Button.tsx',
    context: { action: 'save' },
  })

  console.log(`   Veredicto: ${result2.verdict.toUpperCase()}`)
  console.log(`   Aprobado: ${result2.approved ? '✅' : '❌'}`)
  if (result2.criticalIssues.length > 0) {
    console.log(`   Issues críticos:`)
    result2.criticalIssues.forEach(issue => console.log(`     • ${issue}`))
  }
  console.log()

  // Test 3: Código sin comisión Mercado Pago (debería rechazar)
  console.log('3️⃣ Test: Cálculo de pago sin comisión MP (debería rechazar)\n')
  const noCommissionCode = `
const monto = 1000
const ingresoNeto = monto // ❌ Falta restar 3.5%
`
  const result3 = await supervisor.superviseCode({
    code: noCommissionCode,
    filePath: 'src/lib/payment.ts',
    context: { action: 'save' },
  })

  console.log(`   Veredicto: ${result3.verdict.toUpperCase()}`)
  console.log(`   Aprobado: ${result3.approved ? '✅' : '❌'}`)
  if (result3.criticalIssues.length > 0) {
    console.log(`   Issues críticos:`)
    result3.criticalIssues.forEach(issue => console.log(`     • ${issue}`))
  }
  console.log()

  // Test 4: Archivo muy largo (debería rechazar)
  console.log('4️⃣ Test: Archivo con más de 500 líneas (debería rechazar)\n')
  const longCode = Array(600).fill('const line = "code";').join('\n')
  const result4 = await supervisor.superviseCode({
    code: longCode,
    filePath: 'src/components/LongComponent.tsx',
    context: { action: 'save' },
  })

  console.log(`   Veredicto: ${result4.verdict.toUpperCase()}`)
  console.log(`   Aprobado: ${result4.approved ? '✅' : '❌'}`)
  if (result4.criticalIssues.length > 0) {
    console.log(`   Issues críticos:`)
    result4.criticalIssues.forEach(issue => console.log(`     • ${issue}`))
  }
  console.log()

  // Test 5: Botón pequeño (debería rechazar)
  console.log('5️⃣ Test: Botón con tamaño menor a 48dp (debería rechazar)\n')
  const smallButtonCode = `
export function SmallButton() {
  return <button className="h-8 w-8">Click</button> // ❌ Muy pequeño
}
`
  const result5 = await supervisor.superviseCode({
    code: smallButtonCode,
    filePath: 'src/components/SmallButton.tsx',
    context: { action: 'save' },
  })

  console.log(`   Veredicto: ${result5.verdict.toUpperCase()}`)
  console.log(`   Aprobado: ${result5.approved ? '✅' : '❌'}`)
  if (result5.criticalIssues.length > 0) {
    console.log(`   Issues críticos:`)
    result5.criticalIssues.forEach(issue => console.log(`     • ${issue}`))
  }
  console.log()

  // Resumen
  console.log('='.repeat(60))
  console.log('📊 RESUMEN DE PRUEBAS\n')
  console.log(`Total de pruebas: 5`)
  console.log(`Aprobadas: ${[result1, result2, result3, result4, result5].filter(r => r.approved).length}`)
  console.log(`Rechazadas: ${[result1, result2, result3, result4, result5].filter(r => !r.approved).length}`)
  console.log()

  // Estado del supervisor
  const status = await supervisor.getStatus()
  console.log('🔍 Estado del Supervisor:')
  console.log(`   Activo: ${status.active ? '✅' : '❌'}`)
  console.log(`   Agente Arquitectura: ${status.agents.architecture ? '✅' : '❌'}`)
  console.log(`   Agente Fiscal: ${status.agents.fiscal ? '✅' : '❌'}`)
  console.log(`   Agente UX: ${status.agents.ux ? '✅' : '❌'}`)
  console.log(`   Total validaciones: ${status.totalValidations}`)
  console.log('='.repeat(60) + '\n')
}

testSupervisor().catch((error) => {
  console.error('❌ Error en prueba:', error)
  process.exit(1)
})





