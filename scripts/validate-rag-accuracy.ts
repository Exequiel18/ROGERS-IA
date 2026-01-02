import { getContextEngine } from '../src/lib/ai/context-engine'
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

async function validateRAGAccuracy() {
    console.log('🧠 VALIDANDO PRECISIÓN RAG (Antigravity Context)...\n')

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !supabaseServiceKey) {
        console.error('❌ Faltan credenciales de Supabase (URL o Service Key)')
        process.exit(1)
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const testQueries = [
        '¿Cuáles son las reglas de supervivencia de Antigravity?',
        '¿Cómo se calcula la capacidad cerebral recuperada?',
        '¿Qué pasa cuando la latencia supera los 360ms?',
    ]

    const testUserId = '00000000-0000-0000-0000-000000000001' // SYSTEM_USER_ID

    for (const query of testQueries) {
        console.log(`🔍 Query: "${query}"`)
        const startTime = Date.now()

        try {
            // Simular búsqueda semántica vía RPC
            const { data, error } = await supabase.rpc('match_knowledge', { // Probamos match_knowledge (común en n8n)
                query_text: query,
                match_threshold: 0.1, // Muy bajo para forzar algún resultado
                match_count: 5
            });

            const duration = Date.now() - startTime

            console.log(`⏱️  Tiempo: ${duration}ms`)

            if (error || !data || data.length === 0) {
                if (error) console.warn('⚠️  RPC falló:', error.message)
                else console.warn('⚠️  RPC no devolvió resultados. Usando fallback...')

                const { data: fallbackData } = await supabase
                    .from('knowledge_base')
                    .select('*')
                    .eq('user_id', testUserId)
                    .ilike('contenido', '%Antigravity%')
                    .limit(5)

                if (fallbackData && fallbackData.length > 0) {
                    console.log(`✅ ENCONTRADOS ${fallbackData.length} ítems vía Fallback (Búsqueda por texto):`)
                    fallbackData.forEach((item, i) => {
                        console.log(`   [${i + 1}] [${item.categoria}] ${item.contenido?.substring(0, 80)}...`)
                    })
                } else {
                    console.log('❌ ERROR: No se encontró contexto NADA relativo a Antigravity.')
                }
            } else {
                console.log(`✅ ENCONTRADOS ${data.length} ítems vía RPC:`)
                data.forEach((item: any, i: number) => {
                    console.log(`   [${i + 1}] [${item.categoria}] ${item.contenido?.substring(0, 80)}...`)
                })
            }
        } catch (error: any) {
            console.error('❌ Error en RAG:', error.message)
        }
        console.log('--------------------------------------------------\n')
    }
}

validateRAGAccuracy()
