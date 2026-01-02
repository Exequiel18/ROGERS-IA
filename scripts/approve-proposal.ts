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

async function approveProposal(proposalId: string) {
    console.log(`🔓 APROBANDO PROPUESTA: ${proposalId}\n` + '═'.repeat(60))

    if (!supabaseUrl || !supabaseKey) {
        console.error('❌ Error: Faltan credenciales')
        return
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    // 1. Obtener la propuesta
    const { data: log, error: fetchError } = await supabase
        .from('agent_logs')
        .select('*')
        .eq('id', proposalId)
        .single()

    if (fetchError || !log) {
        console.error('❌ No se encontró la propuesta.')
        return
    }

    // 2. Cambiar estado a prepared_for_sending
    console.log(`✅ Propuesta para ${log.metadata?.lead_username} validada por humano.`)
    const { error: updateError } = await supabase
        .from('agent_logs')
        .update({
            metadata: {
                ...log.metadata,
                status: 'prepared_for_sending',
                approved_at: new Date().toISOString(),
                approved_by: 'Capitán'
            }
        })
        .eq('id', proposalId)

    if (updateError) {
        console.error('❌ Error actualizando estado:', updateError.message)
    } else {
        console.log('🚀 Propuesta LIBERADA. Ejecutá "npm run send:auto" para disparar.')
    }
}

const args = process.argv.slice(2)
if (args.length === 0) {
    console.log('Uso: npx tsx scripts/approve-proposal.ts <ID_COMPLETO_O_PARCIAL>')
} else {
    approveProposal(args[0])
}
