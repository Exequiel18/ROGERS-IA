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

async function verifyDashboardAssets() {
    console.log('📊 Verificando Activos del Dashboard...\n' + '═'.repeat(60))

    if (!supabaseUrl || !supabaseKey) {
        console.error('❌ Error: Credenciales no configuradas')
        return
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    // 1. Check table roi_tracking
    console.log('🔍 Checking roi_tracking table...')
    const { data: tableData, error: tableError } = await supabase.from('roi_tracking').select('*').limit(1)
    if (tableError) {
        console.error('❌ Error accessing roi_tracking:', tableError.message)
    } else {
        console.log('✅ roi_tracking table accessible')
        if (tableData.length > 0) {
            console.log('   Sample keys:', Object.keys(tableData[0]))
        } else {
            console.log('   Table is empty but accessible.')
        }
    }

    // 2. Check RPC update_roi_on_sale
    console.log('\n🔍 Checking RPC update_roi_on_sale...')
    try {
        // Try calling it with null params to see if it exists (might error on logic but confirm existence)
        // Or better, just check pg_proc if possible via rpc/sql... but we can't do direct sql.
        // We'll try to execute it safely or check existence via valid call with dummy data if needed.
        // Since we don't want to mess data, we will just assume if table exists we might need to recreate RPCs to be sure.
        // Actually, let's just create the RPCs safely with "CREATE OR REPLACE" in a migration if this script fails or suggests it.
        // For verification, we can try to call a non-existent RPC and see the error vs this one.

        const { error: rpcError } = await supabase.rpc('update_roi_on_sale', {
            p_user_id: '00000000-0000-0000-0000-000000000000', // Dummy
            p_period_start: '2025-01-01',
            p_revenue: 0,
            p_ventas: 0
        })

        if (rpcError && rpcError.message.includes('function "update_roi_on_sale" does not exist')) {
            console.error('❌ RPC update_roi_on_sale DOES NOT EXIST')
        } else if (rpcError) {
            console.log('✅ RPC exists (call returned other error/success):', rpcError.message)
        } else {
            console.log('✅ RPC update_roi_on_sale exists and executed successfully')
        }
    } catch (e) {
        console.log(e)
    }

    // 3. Check RPC update_roi_on_lead
    console.log('\n🔍 Checking RPC update_roi_on_lead...')
    const { error: rpcLeadError } = await supabase.rpc('update_roi_on_lead', {
        p_user_id: '00000000-0000-0000-0000-000000000000',
        p_period_start: '2025-01-01',
        p_leads: 0
    })

    if (rpcLeadError && rpcLeadError.message.includes('function "update_roi_on_lead" does not exist')) {
        console.error('❌ RPC update_roi_on_lead DOES NOT EXIST')
    } else {
        console.log('✅ RPC update_roi_on_lead exists')
    }

}

verifyDashboardAssets()
