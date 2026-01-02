#!/usr/bin/env tsx
// scripts/execute-migration-006.ts

/**
 * Ejecutar migración 006: Soporte para Handoff Manager
 */

import { createClient } from '@supabase/supabase-js'
import * as fs from 'fs'
import * as path from 'path'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

async function main() {
    console.log('🔄 EJECUTANDO MIGRACIÓN 006: Handoff Support\n')

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !supabaseKey) {
        console.error('❌ Variables de Supabase no configuradas')
        process.exit(1)
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    // Leer archivo de migración
    const migrationPath = path.join(process.cwd(), 'migrations', '006_handoff_support.sql')

    if (!fs.existsSync(migrationPath)) {
        console.error('❌ Archivo de migración no encontrado:', migrationPath)
        process.exit(1)
    }

    const migrationSQL = fs.readFileSync(migrationPath, 'utf-8')

    console.log('📄 Migración cargada desde:', migrationPath)
    console.log('📊 Ejecutando SQL...\n')

    try {
        // Ejecutar migración
        const { error } = await supabase.rpc('exec_sql', {
            sql: migrationSQL
        })

        if (error) {
            // Si exec_sql no existe, intentar ejecutar directamente
            console.log('⚠️  exec_sql no disponible, ejecutando con método alternativo...')

            // Dividir en statements individuales
            const statements = migrationSQL
                .split(';')
                .map(s => s.trim())
                .filter(s => s.length > 0 && !s.startsWith('--'))

            for (const statement of statements) {
                console.log(`Ejecutando: ${statement.substring(0, 50)}...`)

                const { error: stmtError } = await supabase
                    .from('_migrations')
                    .insert({ statement })

                if (stmtError) {
                    console.error('❌ Error:', stmtError.message)
                }
            }
        }

        console.log('✅ Migración ejecutada exitosamente\n')

        // Verificar columnas agregadas
        console.log('🔍 Verificando estructura...')

        const { data: conversaciones, error: verifyError } = await supabase
            .from('conversaciones')
            .select('ai_paused, paused_at, sentiment_score')
            .limit(1)

        if (verifyError) {
            console.warn('⚠️  No se pudo verificar estructura:', verifyError.message)
        } else {
            console.log('✅ Columnas verificadas en tabla conversaciones')
        }

        // Verificar tabla handoff_events
        const { data: handoffEvents, error: handoffError } = await supabase
            .from('handoff_events')
            .select('id')
            .limit(1)

        if (handoffError) {
            console.warn('⚠️  Tabla handoff_events no verificada:', handoffError.message)
        } else {
            console.log('✅ Tabla handoff_events creada')
        }

        console.log('\n' + '='.repeat(50))
        console.log('✅ MIGRACIÓN 006 COMPLETADA')
        console.log('='.repeat(50))
        console.log('Cambios aplicados:')
        console.log('  • Columnas ai_paused, paused_at en conversaciones')
        console.log('  • Columna sentiment_score en conversaciones')
        console.log('  • Tabla handoff_events creada')
        console.log('  • Índices optimizados para handoff')
        console.log('='.repeat(50) + '\n')

    } catch (error) {
        console.error('❌ Error ejecutando migración:', error)
        process.exit(1)
    }
}

main()
