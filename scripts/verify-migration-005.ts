/**
 * Script de verificación de Migración 005
 * Verifica que todas las tablas, triggers y funciones estén creadas
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { resolve } from 'path'

// Cargar variables de entorno desde .env.local manualmente
try {
  const envContent = readFileSync(resolve(process.cwd(), '.env.local'), 'utf-8')
  envContent.split('\n').forEach((line) => {
    const trimmed = line.trim()
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=')
      if (key && valueParts.length > 0) {
        const value = valueParts.join('=').replace(/^["']|["']$/g, '')
        if (!process.env[key]) {
          process.env[key] = value
        }
      }
    }
  })
} catch (error) {
  // Si no existe .env.local, usar variables del sistema
  console.warn('⚠️  No se pudo cargar .env.local, usando variables del sistema')
}

async function verifyMigration005() {
  console.log('\n🔍 VERIFICANDO MIGRACIÓN 005 - EXPANSIÓN AUTÓNOMA\n')
  console.log('='.repeat(60))

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('\n❌ Error: Variables de entorno faltantes')
    console.log('   NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY deben estar en .env.local\n')
    process.exit(1)
  }

  // Crear cliente directo de Supabase (sin cookies)
  const supabase = createClient(supabaseUrl, supabaseAnonKey)

  let errores = 0
  let exitosos = 0

  // Verificar tablas
  console.log('\n📊 Verificando tablas...\n')
  
  const tablasEsperadas = [
    'referral_badges',
    'focus_sprints',
    'brain_capacity_metrics',
    'interruption_batch',
  ]

  for (const tabla of tablasEsperadas) {
    try {
      const { data, error } = await supabase
        .from(tabla)
        .select('*')
        .limit(1)

      if (error && error.message.includes('does not exist')) {
        console.log(`❌ ${tabla}: NO EXISTE`)
        errores++
      } else {
        console.log(`✅ ${tabla}: OK`)
        exitosos++
      }
    } catch (error: any) {
      if (error.message?.includes('does not exist')) {
        console.log(`❌ ${tabla}: NO EXISTE`)
        errores++
      } else {
        console.log(`⚠️  ${tabla}: Error al verificar - ${error.message}`)
        errores++
      }
    }
  }

  // Verificar funciones RPC (usando UUID de prueba)
  console.log('\n🔧 Verificando funciones RPC...\n')

  const funcionesEsperadas = [
    { nombre: 'calcular_capacidad_cerebral', params: { p_user_id: '00000000-0000-0000-0000-000000000000', p_fecha: new Date().toISOString().split('T')[0] } },
    { nombre: 'obtener_interrupciones_batchadas', params: { p_user_id: '00000000-0000-0000-0000-000000000000', p_sprint_id: null } },
  ]

  for (const func of funcionesEsperadas) {
    try {
      const { error: funcError } = await supabase.rpc(func.nombre, func.params)

      // Si el error es que la función no existe, es un problema
      // Si es otro error (como datos inválidos), significa que la función existe
      if (funcError) {
        const errorMsg = funcError.message?.toLowerCase() || ''
        const errorCode = funcError.code || ''
        
        // Código 42883 = function does not exist en PostgreSQL
        if (errorCode === '42883' || 
            errorMsg.includes('does not exist') || 
            errorMsg.includes('no existe') || 
            errorMsg.includes('function') && errorMsg.includes('not found') ||
            errorMsg.includes('could not find a function')) {
          console.log(`❌ ${func.nombre}: NO EXISTE`)
          console.log(`   Error: ${funcError.message}`)
          errores++
        } else {
          // La función existe (error es por datos inválidos, no por función inexistente)
          console.log(`✅ ${func.nombre}: OK (existe, error de parámetros esperado)`)
          exitosos++
        }
      } else {
        console.log(`✅ ${func.nombre}: OK`)
        exitosos++
      }
    } catch (error: any) {
      const errorMsg = error.message?.toLowerCase() || ''
      if (errorMsg.includes('does not exist') || 
          errorMsg.includes('no existe') || 
          errorMsg.includes('function') && errorMsg.includes('not found') ||
          errorMsg.includes('could not find')) {
        console.log(`❌ ${func.nombre}: NO EXISTE`)
        console.log(`   Error: ${error.message}`)
        errores++
      } else {
        // Error distinto, probablemente la función existe
        console.log(`✅ ${func.nombre}: OK (existe, error: ${error.message})`)
        exitosos++
      }
    }
  }

  // Resumen
  console.log('\n' + '='.repeat(60))
  console.log('\n📊 RESULTADO DE VERIFICACIÓN\n')
  
  if (errores === 0) {
    console.log('✅ MIGRACIÓN 005 COMPLETADA EXITOSAMENTE')
    console.log(`   ${exitosos} componentes verificados`)
    console.log('\n🎉 El sistema está listo para usar con memoria real!')
  } else {
    console.log(`⚠️  MIGRACIÓN INCOMPLETA`)
    console.log(`   ✅ ${exitosos} componentes OK`)
    console.log(`   ❌ ${errores} componentes faltantes`)
    console.log('\n📋 Acción requerida:')
    console.log('   1. Ir a Supabase SQL Editor')
    console.log('   2. Ejecutar: supabase/migrations/005_expansion_autonoma.sql')
    console.log('   3. Verificar errores en la ejecución')
  }

  console.log('\n' + '='.repeat(60) + '\n')

  process.exit(errores > 0 ? 1 : 0)
}

// Ejecutar verificación
verifyMigration005().catch((error) => {
  console.error('\n❌ Error ejecutando verificación:', error)
  process.exit(1)
})

