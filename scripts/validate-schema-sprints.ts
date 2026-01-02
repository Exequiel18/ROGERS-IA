import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { resolve } from 'path'

// Cargar variables de entorno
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
    console.warn('⚠️  No se pudo cargar .env.local')
}

async function validateSchema() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseAnonKey) {
        process.exit(1)
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    console.log('🔍 VALIDANDO SCHEMA DE focus_sprints...')

    // Intentar un select simple para ver qué columnas existen
    const { data, error } = await supabase
        .from('focus_sprints')
        .select('*')
        .limit(1)

    if (error) {
        console.error('❌ Error al consultar focus_sprints:', error.message)

        // Intentar obtener columnas via RPC si está disponible o simplemente fallar con info
        if (error.message.includes('column')) {
            console.log('💡 El error sugiere que algunas columnas no existen.')
        }
    } else {
        if (data && data.length > 0) {
            console.log('✅ Columnas encontradas:', Object.keys(data[0]).join(', '))
        } else {
            console.log('ℹ️ No hay datos en focus_sprints, intentando inserción mínima para probar schema...')
            // Inserción de prueba con solo user_id para ver qué falla
            const { error: insertError } = await supabase
                .from('focus_sprints')
                .insert({ user_id: '00000000-0000-0000-0000-000000000000' })

            console.log('📝 Resultado de inserción mínima:', insertError?.message)
        }
    }
}

validateSchema()
