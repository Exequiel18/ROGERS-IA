#!/usr/bin/env tsx
// scripts/setup-redis-upstash.ts

/**
 * Script de configuración y validación de Redis (Upstash)
 * Verifica conectividad y prepara el motor de emergencia
 */

import { Redis } from '@upstash/redis'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const REQUIRED_ENV_VARS = [
    'UPSTASH_REDIS_URL',
    'UPSTASH_REDIS_TOKEN',
]

async function main() {
    console.log('🔋 CONFIGURACIÓN REDIS (UPSTASH) - Motor de Emergencia\n')

    // 1. Validar variables de entorno
    console.log('1️⃣ Validando variables de entorno...')
    const missingVars = REQUIRED_ENV_VARS.filter(v => !process.env[v])

    if (missingVars.length > 0) {
        console.error('❌ Variables faltantes:')
        missingVars.forEach(v => console.error(`   - ${v}`))
        console.log('\n📝 Copia .env.example a .env.local y completa las credenciales')
        process.exit(1)
    }
    console.log('✅ Variables de entorno configuradas\n')

    // 2. Conectar a Redis
    console.log('2️⃣ Conectando a Redis...')
    const redis = new Redis({
        url: process.env.UPSTASH_REDIS_URL!,
        token: process.env.UPSTASH_REDIS_TOKEN!,
    })

    try {
        // 3. Test de conectividad
        console.log('3️⃣ Probando conectividad...')
        const startTime = Date.now()
        await redis.set('test:connection', 'OK', { ex: 10 })
        const result = await redis.get('test:connection')
        const latency = Date.now() - startTime

        if (result !== 'OK') {
            throw new Error('Test de escritura/lectura falló')
        }

        console.log(`✅ Conectividad OK - Latencia: ${latency}ms`)

        if (latency > 100) {
            console.warn(`⚠️  Latencia alta (${latency}ms). Recomendado: < 100ms`)
        }

        // 4. Configurar keys de cache
        console.log('\n4️⃣ Inicializando estructura de cache...')

        // Cache de validación de pagos (ejemplo)
        await redis.setex('payment:validation:1000', 3600, JSON.stringify({
            monto_bruto: 1000,
            comision_mp: 35,
            monto_neto: 965,
            margin_protected: true,
            validation_passed: true,
            timestamp: new Date().toISOString(),
        }))

        console.log('✅ Estructura de cache inicializada')

        // 5. Test de performance
        console.log('\n5️⃣ Test de performance (10 operaciones)...')
        const perfStart = Date.now()

        for (let i = 0; i < 10; i++) {
            await redis.get(`test:perf:${i}`)
        }

        const perfTime = Date.now() - perfStart
        const avgLatency = perfTime / 10

        console.log(`✅ Performance OK - Latencia promedio: ${avgLatency.toFixed(2)}ms`)

        // 6. Verificar umbral crítico
        console.log('\n6️⃣ Verificando umbral crítico (360ms)...')
        if (avgLatency < 360) {
            console.log('✅ Latencia bajo umbral crítico ✈️')
        } else {
            console.warn('⚠️  Latencia excede umbral crítico')
        }

        // 7. Resumen final
        console.log('\n' + '='.repeat(50))
        console.log('🎯 REDIS UPSTASH - ESTADO FINAL')
        console.log('='.repeat(50))
        console.log(`Conectividad:     ✅ ONLINE`)
        console.log(`Latencia inicial: ${latency}ms`)
        console.log(`Latencia promedio: ${avgLatency.toFixed(2)}ms`)
        console.log(`Umbral crítico:   360ms`)
        console.log(`Estado:           ${avgLatency < 360 ? '✅ OPERATIVO' : '⚠️  REVISAR'}`)
        console.log('='.repeat(50))

        // 8. Cleanup
        await redis.del('test:connection')

        console.log('\n✅ Configuración completada exitosamente')
        console.log('🔋 Motor de emergencia ACTIVADO\n')

    } catch (error) {
        console.error('\n❌ Error de conexión:', error)
        console.log('\n📋 Checklist de troubleshooting:')
        console.log('   1. Verificar UPSTASH_REDIS_URL es correcto')
        console.log('   2. Verificar UPSTASH_REDIS_TOKEN es válido')
        console.log('   3. Verificar firewall/red permite conexión a Upstash')
        console.log('   4. Verificar database Redis existe en Upstash dashboard')
        process.exit(1)
    }
}

main()
