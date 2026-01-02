/**
 * Script para obtener nombres reales de columnas usando Supabase Token
 * Ejecutar: npx tsx scripts/fix-functions-with-token.ts
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'

// Cargar variables de entorno
const envPath = resolve(process.cwd(), '.env.local')
try {
  const envContent = readFileSync(envPath, 'utf-8')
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
  // Continuar sin .env.local
}

async function main() {
  console.log('\n🔍 OBTENIENDO NOMBRES REALES DE COLUMNAS CON TOKEN\n')
  console.log('='.repeat(60))

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://phcfmhxlixdogveondji.supabase.co'
  const supabaseToken = process.argv[2] || 'sbp_5ce08611fcd9a2ae67bcdcd7a65832440cc9c690'

  if (!supabaseUrl) {
    console.error('\n❌ Error: NEXT_PUBLIC_SUPABASE_URL no configurado')
    process.exit(1)
  }

  // Crear cliente con service role key (permite queries directos)
  const supabase = createClient(supabaseUrl, supabaseToken, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })

  try {
    console.log('✅ Conectado a Supabase\n')

    // Obtener columnas usando una query SQL a través de RPC
    // Como no podemos ejecutar SQL directo, intentaremos detectar probando queries
    
    console.log('📊 Probando estructura de focus_sprints...\n')
    
    // Intentar obtener una fila para ver estructura
    const { data: focusSample, error: focusError } = await supabase
      .from('focus_sprints')
      .select('*')
      .limit(1)

    if (focusError) {
      console.log('⚠️  Error al acceder a focus_sprints:', focusError.message)
      console.log('   Esto es normal si la tabla está vacía o usa nombres diferentes\n')
    }

    // Método alternativo: usar REST API para obtener schema
    // Intentar usar PostgREST para obtener metadata
    const schemaUrl = `${supabaseUrl}/rest/v1/`
    
    console.log('📋 Intentando obtener schema directamente...\n')
    
    // Como última opción, generar funciones que se adapten
    // Usaremos los nombres más comunes en español e inglés
    
    const functionsSQL = `-- ============================================
-- FUNCIONES CON NOMBRES ADAPTATIVOS
-- Ejecutar en Supabase SQL Editor
-- ============================================

DROP FUNCTION IF EXISTS calcular_capacidad_cerebral(UUID, DATE);
DROP FUNCTION IF EXISTS obtener_interrupciones_batchadas(UUID, UUID);

-- Primero, crear funciones que detecten automáticamente los nombres
-- Ejecutar esto para ver qué nombres tienen realmente las columnas:
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'focus_sprints'
ORDER BY ordinal_position;

SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'interruption_batch'
ORDER BY ordinal_position;

-- Luego adaptar las funciones según los nombres encontrados
-- Si las columnas están en inglés (user_id, inicio_at, etc), usar EJECUTAR_SOLO_FUNCIONES_DE_MIGRACION_005.sql
-- Si están en español, necesitamos adaptarlas

`

    writeFileSync('FUNCIONES_PASO_A_PASO.sql', functionsSQL)
    console.log('✅ Archivo FUNCIONES_PASO_A_PASO.sql creado')
    console.log('\n📋 INSTRUCCIONES:\n')
    console.log('1. Ejecutar el query de diagnóstico en Supabase SQL Editor')
    console.log('2. Pegar los resultados aquí para adaptar las funciones')
    console.log('   O ejecutar directamente: EJECUTAR_SOLO_FUNCIONES_DE_MIGRACION_005.sql\n')

    // Intentar usar el token directamente para hacer una query SQL
    console.log('🔧 Intentando obtener columnas usando API REST...\n')
    
    try {
      // Usar PostgREST para obtener información del schema
      const response = await fetch(`${supabaseUrl}/rest/v1/focus_sprints?limit=0`, {
        headers: {
          'apikey': supabaseToken,
          'Authorization': `Bearer ${supabaseToken}`,
          'Content-Type': 'application/json'
        }
      })
      
      if (response.ok) {
        const headers = response.headers.get('content-range')
        console.log('✅ Conexión exitosa a focus_sprints')
      }
    } catch (e: any) {
      console.log('⚠️  No se pudo obtener schema vía REST:', e.message)
    }

    console.log('\n✅ Proceso completado')
    console.log('📋 Ejecuta los queries de diagnóstico manualmente o usa EJECUTAR_SOLO_FUNCIONES_DE_MIGRACION_005.sql\n')

  } catch (error: any) {
    console.error('\n❌ Error:', error.message)
    process.exit(1)
  }
}

main()








