import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { resolve } from 'path'

// Load Environment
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
} catch (error) { }

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

async function diagnose() {
    const supabase = createClient(supabaseUrl!, supabaseKey!)

    console.log('🧐 DIAGNÓSTICO PROFUNDO\n')

    // 1. Columnas Reales via RPC o directo
    console.log('--- Columnas en valor_tracking ---')
    // Intentamos via rpc indirecto si information_schema no está expuesto
    const { data: cols, error: colError } = await supabase.from('valor_tracking').select('*').limit(0);
    // Nota: PostgREST NO devuelve nombres de columnas en select limit 0 si no hay datos en algunos clientes.
    // Usaremos un truco: select con nombres explícitos.
    const { error: testError } = await supabase.from('valor_tracking').select('comision, monto_neto').limit(1);

    if (testError) {
        console.log('❌ Error: Las columnas NO parecen existir:', testError.message)
    } else {
        console.log('✅ Las columnas EXISTEN físicamente.')
    }

    // 2. RAG Content Check
    console.log('\n--- Contenido RAG ---')
    const { data: rules } = await supabase.from('knowledge_base').select('contenido').limit(3)
    console.log('Muestra de contenido:', rules?.map(r => r.contenido.substring(0, 50)))

    // 3. RAG Search Broad Test (Using text-based part of match_knowledge)
    console.log('\n--- Búsqueda Broad ---')
    const queries = ['regla', 'antigravity', 'comision', 'margen']
    for (const q of queries) {
        const { data: res } = await supabase.rpc('match_knowledge', {
            query_text: q,
            match_threshold: 0.01,
            match_count: 3
        })
        console.log(`Query "${q}": ${res?.length || 0} resultados`)
        if (res && res.length > 0) {
            console.log(`   Ejemplo: [${res[0].categoria}]`)
        }
    }
}

diagnose()
