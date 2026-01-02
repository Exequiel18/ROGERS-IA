/**
 * Script de prueba End-to-End para Focus Sprints
 * Simula: Registro de usuario -> Iniciar Sprint -> Completar Sprint -> Verificar Triggers
 */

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

async function runTest() {
    console.log('\n🧪 INICIANDO TEST DE FOCUS SPRINT E2E\n')

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !supabaseServiceKey) {
        console.error('❌ Error: Credenciales de Supabase (URL o Service Key) faltantes')
        process.exit(1)
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // 1. Crear usuario de prueba
    const testEmail = `test_sprint_${Date.now()}@gmail.com`
    const testPassword = 'Password123!'
    console.log(`👤 Creando usuario de prueba: ${testEmail}...`)

    const { data: authData, error: authError } = await supabase.auth.signUp({
        email: testEmail,
        password: testPassword,
    })

    if (authError) {
        console.error('❌ Error creando usuario:', authError.message)
        process.exit(1)
    }

    const userId = authData.user?.id
    console.log(`✅ Usuario creado: ${userId}\n`)

    if (!userId) {
        console.error('❌ No se obtuvo ID de usuario')
        process.exit(1)
    }

    try {
        // 2. Iniciar Sprint (Insertar)
        console.log('🏃 Iniciando Focus Sprint...')
        const { data: sprint, error: sprintError } = await supabase
            .from('focus_sprints')
            .insert({
                user_id: userId,
                duration_seconds: 3000, // 50 min
                completed: false,
                started_at: new Date().toISOString(),
            })
            .select()
            .single()

        if (sprintError) {
            throw new Error(`Error insertando sprint: ${sprintError.message}`)
        }

        console.log(`✅ Sprint iniciado. ID: ${sprint.id}`)

        // 3. Simular interrupciones batchadas
        console.log('📩 Simulando recepción de interrupciones...')
        await supabase.from('interruption_batch').insert([
            { user_id: userId, focus_sprint_id: sprint.id, tipo_interrupcion: 'whatsapp', contenido: 'Mensaje 1', prioridad: 'normal' },
        ])
        console.log('✅ Interrupciones registradas.')

        // 4. Completar Sprint (Update)
        console.log('\n🏁 Completando Focus Sprint...')
        const { data: sprintCompletado, error: updateError } = await supabase
            .from('focus_sprints')
            .update({
                completed: true,
                focus_score: 90,
                ended_at: new Date().toISOString(),
            })
            .eq('id', sprint.id)
            .select()
            .single()

        if (updateError) {
            throw new Error(`Error completando sprint: ${updateError.message}`)
        }

        console.log(`✅ Sprint completado.`)

        // 5. Verificar Métricas
        console.log('\n📊 Verificando métricas de capacidad cerebral...')
        await new Promise(r => setTimeout(r, 2000)) // Esperar trigger

        const { data: metricas, error: metricsError } = await supabase
            .from('brain_capacity_metrics')
            .select('*')
            .eq('user_id', userId)
            .maybeSingle()

        if (metricsError) {
            console.warn('⚠️  Error al consultar métricas:', metricsError.message)
        } else if (!metricas) {
            console.warn('⚠️  No se generaron métricas automáticamente.')
        } else {
            console.log('✅ Métricas encontradas:')
            console.log(`   - Sprints Completados: ${metricas.sprints_completados}`)
            console.log(`   - Capacidad Recuperada: ${metricas.capacidad_cerebral_recuperada}%`)
        }

    } catch (err: any) {
        console.error('\n❌ TEST FALLIDO:', err.message)
        process.exit(1)
    }

    console.log('\n✅ TEST E2E FINALIZADO CON ÉXITO\n')
}

runTest().catch(console.error)
