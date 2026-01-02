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

async function massApprove() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !supabaseKey) { return }

    const supabase = createClient(supabaseUrl, supabaseKey)

    console.log('🔓 RELEASING HIIL SAFETY LOCKS (MASS APPROVAL)...\n' + '='.repeat(60))

    // 1. Get all waiting logs
    const { data: logs } = await supabase
        .from('agent_logs')
        .select('id, metadata')
        .eq('tipo_evento', 'mensaje')
        .contains('metadata', { status: 'WAITING_APPROVAL' })

    if (!logs || logs.length === 0) {
        console.log('⚠️  No proposals found waiting for approval.')
        return
    }

    console.log(`📋 Found ${logs.length} proposals waiting. Approving ALL per Director's Order...`)

    // 2. Approve them
    for (const log of logs) {
        const { error } = await supabase
            .from('agent_logs')
            .update({
                metadata: {
                    ...log.metadata,
                    status: 'prepared_for_sending',
                    approved_at: new Date().toISOString(),
                    approved_by: 'DIRECTOR_OVERRIDE'
                }
            })
            .eq('id', log.id)

        if (!error) {
            console.log(`   ✅ Approved ${log.id} (${log.metadata.lead_username})`)
        } else {
            console.log(`   ❌ Error approving ${log.id}: ${error.message}`)
        }
    }

    console.log(`\n🎉 All proposals armed and ready for auto-sender.`)
}

massApprove()
