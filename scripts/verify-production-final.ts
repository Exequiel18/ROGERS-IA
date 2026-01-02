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

async function verifyAll() {
    console.log('🚀 VERIFICACIÓN FINAL DE PRODUCCIÓN\n' + '═'.repeat(40))

    if (!supabaseUrl || !supabaseKey) {
        console.error('❌ Error: Faltan credenciales')
        return
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    // 1. Verificar Columnas Financieras
    console.log('\n💰 [FINANZAS] Verificando columnas en valor_tracking...')
    const { data: vtData, error: vtError } = await supabase.from('valor_tracking').select('*').limit(1)
    if (vtError) {
        console.error('❌ Error al leer valor_tracking:', vtError.message)
    } else {
        const cols = Object.keys(vtData?.[0] || {})
        const required = ['comision', 'monto_neto', 'tasa_comision']
        const missing = required.filter(c => !cols.includes(c))
        if (missing.length === 0) {
            console.log('✅ Columnas financieras: PRESENTES')
        } else {
            console.log('⚠️  Faltan columnas:', missing.join(', '))
        }
    }

    // 2. Verificar RAG
    console.log('\n🧠 [RAG] Verificando registros en knowledge_base...')
    const { data: kbData, error: kbError, count } = await supabase
        .from('knowledge_base')
        .select('*', { count: 'exact' })
        .eq('user_id', '00000000-0000-0000-0000-000000000001')
        .limit(1)

    if (kbError) {
        console.error('❌ Error al leer knowledge_base:', kbError.message)
    } else {
        console.log(`✅ Reglas encontradas: ${count}`)
        if (count && count > 0) {
            console.log(`✅ Contenido de prueba: "${kbData?.[0]?.contenido.substring(0, 50)}..."`)
        } else {
            console.log('⚠️  No hay reglas cargadas para el System User.')
        }
    }

    // 3. Probar match_knowledge
    console.log('\n🔍 [IA] Probando función match_knowledge...')
    const { data: searchData, error: searchError } = await supabase.rpc('match_knowledge', {
        query_text: 'antigravity',
        match_threshold: 0.1,
        match_count: 5
    })

    if (searchError) {
        console.error('❌ RPC match_knowledge falló:', searchError.message)
    } else {
        console.log(`✅ Resultados de búsqueda: ${searchData?.length || 0}`)
        searchData?.forEach((item: any) => console.log(`   - [${item.categoria}]`))
    }

    console.log('\n' + '═'.repeat(40) + '\n🎉 PROCESO COMPLETADO')
}

verifyAll()
