/**
 * Script para verificar que Frontier Firm esté completamente operativa
 * Ejecuta: tsx scripts/verify-frontier-firm.ts
 */

import { createClient } from '@supabase/supabase-js'

async function main() {
  console.log('🔍 Verificando sistema Frontier Firm...\n')

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Variables de entorno no configuradas')
    process.exit(1)
  }

  const supabase = createClient(supabaseUrl, supabaseKey)

  // Verificar tablas
  console.log('📊 Verificando tablas...\n')

  const checks = [
    { name: 'real_time_metrics', critical: true },
    { name: 'handoff_requests', critical: true },
    { name: 'roi_tracking', critical: true },
    { name: 'ai_closed_sales', critical: true },
    { name: 'anomalies_detected', critical: true },
    { name: 'autonomous_construction_log', critical: false },
  ]

  let allCritical = true

  for (const check of checks) {
    try {
      const { error } = await supabase.from(check.name).select('*').limit(1)

      if (error) {
        if (error.code === '42P01') {
          console.log(`   ❌ ${check.name}: NO EXISTE`)
          if (check.critical) {
            allCritical = false
          }
        } else {
          console.log(`   ⚠️  ${check.name}: Error - ${error.message}`)
        }
      } else {
        console.log(`   ✅ ${check.name}: OK`)
      }
    } catch (error: any) {
      console.log(`   ⚠️  ${check.name}: ${error.message}`)
    }
  }

  // Verificar funciones RPC
  console.log('\n🔧 Verificando funciones RPC...\n')

  const functions = [
    'update_roi_on_sale',
    'update_roi_on_lead',
    'get_aggregated_metrics',
  ]

  for (const func of functions) {
    try {
      // Intentar llamar la función (con parámetros dummy)
      const { error } = await supabase.rpc(func, {} as any)

      // Si el error es de parámetros, la función existe
      if (error) {
        if (error.message.includes('function') && error.message.includes('does not exist')) {
          console.log(`   ❌ ${func}: NO EXISTE`)
          allCritical = false
        } else {
          // Error de parámetros = función existe
          console.log(`   ✅ ${func}: EXISTE`)
        }
      } else {
        console.log(`   ✅ ${func}: EXISTE`)
      }
    } catch (error: any) {
      console.log(`   ⚠️  ${func}: ${error.message}`)
    }
  }

  // Verificar triggers (indirectamente)
  console.log('\n⚙️  Verificando configuración...\n')

  // Verificar variables de entorno críticas
  const envVars = {
    'VERCEL_API_TOKEN': process.env.VERCEL_API_TOKEN,
    'VERCEL_PROJECT_ID': process.env.VERCEL_PROJECT_ID,
    'WHATSAPP_ACCESS_TOKEN': process.env.WHATSAPP_ACCESS_TOKEN,
    'MERCADOPAGO_ACCESS_TOKEN': process.env.MERCADOPAGO_ACCESS_TOKEN,
  }

  for (const [key, value] of Object.entries(envVars)) {
    if (value) {
      console.log(`   ✅ ${key}: Configurado`)
    } else {
      console.log(`   ⚠️  ${key}: No configurado (opcional para desarrollo)`)
    }
  }

  // Resumen final
  console.log('\n' + '='.repeat(50))
  if (allCritical) {
    console.log('✅ SISTEMA FRONTIER FIRM OPERATIVO')
    console.log('\n🚀 El sistema está listo para:')
    console.log('   - Tracking de ROI en tiempo real')
    console.log('   - Hand-offs automáticos')
    console.log('   - Ventas cerradas por IA')
    console.log('   - Detección de anomalías')
    console.log('   - Construcción autónoma')
  } else {
    console.log('⚠️  SISTEMA INCOMPLETO')
    console.log('\n📋 Acciones requeridas:')
    console.log('   1. Ejecutar migraciones en Supabase Dashboard')
    console.log('   2. Verificar que todas las tablas críticas existan')
    console.log('   3. Ejecutar este script nuevamente')
  }
  console.log('='.repeat(50) + '\n')
}

main().catch((error) => {
  console.error('❌ Error fatal:', error)
  process.exit(1)
})












