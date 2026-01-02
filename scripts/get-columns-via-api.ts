/**
 * Script para obtener nombres de columnas usando Service Role Key
 * Intenta usar la API REST de Supabase
 */

import { createClient } from '@supabase/supabase-js'
import { writeFileSync } from 'fs'

const SUPABASE_URL = 'https://phcfmhxlixdogveondji.supabase.co'
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBoY2ZtaHhsaXhkb2d2ZW9uZGppIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDU4NjA3NywiZXhwIjoyMDgwMTYyMDc3fQ.xYKb_yoQEqozQzHv0uwTUSJEp5Q4YAjWwKw3QMKI7Hk'

async function main() {
  console.log('\n🔍 Intentando obtener nombres de columnas vía API...\n')
  
  try {
    // Intentar usar fetch directamente para ejecutar SQL
    // Supabase tiene un endpoint para ejecutar SQL con service role key
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_table_columns`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SERVICE_ROLE_KEY,
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
      },
      body: JSON.stringify({
        table_name: 'focus_sprints',
        schema_name: 'public'
      })
    })

    console.log('Response status:', response.status)
    
    if (!response.ok) {
      // Si no funciona, generar SQL para ejecución manual
      console.log('⚠️  No se pudo obtener vía API. Generando SQL para ejecución manual...\n')
      
      const sqlQuery = `-- ============================================
-- OBTENER TODAS LAS COLUMNAS EXACTAS
-- Ejecutar en Supabase SQL Editor
-- ============================================

-- FOCUS_SPRINTS
SELECT 
  quote_ident(column_name) as nombre_para_sql,
  column_name as nombre_original,
  data_type,
  ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'focus_sprints'
ORDER BY ordinal_position;

-- INTERRUPTION_BATCH
SELECT 
  quote_ident(column_name) as nombre_para_sql,
  column_name as nombre_original,
  data_type,
  ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'interruption_batch'
ORDER BY ordinal_position;
`

      writeFileSync('OBTENER_COLUMNAS_EXACTAS.sql', sqlQuery)
      console.log('✅ Archivo generado: OBTENER_COLUMNAS_EXACTAS.sql\n')
      console.log('📋 Ejecutá este SQL en Supabase SQL Editor y pegame TODOS los resultados\n')
      
      // Intentar método alternativo: usar Supabase client para hacer queries directas
      console.log('🔄 Intentando método alternativo...\n')
      
      const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
        auth: { autoRefreshToken: false, persistSession: false }
      })

      // Intentar hacer una query simple para ver la estructura
      const { data: testData, error: testError } = await supabase
        .from('focus_sprints')
        .select('*')
        .limit(0)

      if (testError) {
        console.log('❌ Error:', testError.message)
        console.log('\n💡 Necesito que ejecutes el SQL manualmente o me des la contraseña de PostgreSQL\n')
        process.exit(0)
      }

      // Si llegamos aquí, podemos intentar obtener schema de otra forma
      console.log('✅ Conexión exitosa, pero necesito ejecutar SQL directo\n')
      console.log('📋 Por favor ejecutá OBTENER_COLUMNAS_EXACTAS.sql y pegame los resultados\n')
    }
  } catch (error: any) {
    console.error('❌ Error:', error.message)
    console.log('\n📋 Generando SQL para ejecución manual...\n')
    
    const sqlQuery = `-- ============================================
-- OBTENER TODAS LAS COLUMNAS EXACTAS
-- Ejecutar en Supabase SQL Editor
-- ============================================

-- FOCUS_SPRINTS
SELECT 
  quote_ident(column_name) as nombre_para_sql,
  column_name as nombre_original,
  data_type,
  ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'focus_sprints'
ORDER BY ordinal_position;

-- INTERRUPTION_BATCH
SELECT 
  quote_ident(column_name) as nombre_para_sql,
  column_name as nombre_original,
  data_type,
  ordinal_position
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'interruption_batch'
ORDER BY ordinal_position;
`

    writeFileSync('OBTENER_COLUMNAS_EXACTAS.sql', sqlQuery)
    console.log('✅ Archivo generado: OBTENER_COLUMNAS_EXACTAS.sql\n')
    console.log('📋 Ejecutá este SQL en Supabase SQL Editor y pegame TODOS los resultados\n')
  }
}

main()








