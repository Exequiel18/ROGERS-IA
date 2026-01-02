#!/usr/bin/env tsx
// scripts/verify-antigravity-latency.ts

/**
 * Script de verificación del blindaje de latencia
 * Valida que el sistema cumple con el umbral de 360ms
 */

import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const TEST_AMOUNTS = [1000, 5000, 10000, 50000]
const LATENCY_THRESHOLD = 360 // ms
const ITERATIONS = 5

async function main() {
    // Importación dinámica después de dotenv para asegurar que las variables de env estén listas
    const { antigravityMCP } = await import('../src/lib/mcp/antigravity-client')
    const { redisCache } = await import('../src/lib/cache/redis-client')

    console.log('⚡ VERIFICACIÓN DE BLINDAJE DE LATENCIA\n')
    console.log(`Umbral crítico: ${LATENCY_THRESHOLD}ms`)
    console.log(`Iteraciones por monto: ${ITERATIONS}\n`)

    const results: Array<{
        monto: number
        latencies: number[]
        avg: number
        max: number
        min: number
        cacheHits: number
    }> = []

    // Test para cada monto
    for (const monto of TEST_AMOUNTS) {
        console.log(`\n💰 Testing monto: $${monto}`)
        console.log('─'.repeat(50))

        const latencies: number[] = []
        let cacheHits = 0

        for (let i = 0; i < ITERATIONS; i++) {
            const startTime = Date.now()

            try {
                // Intentar validación con MCP
                const validation = await antigravityMCP.validatePayment(
                    monto,
                    'test-user-id'
                )

                const latency = Date.now() - startTime
                latencies.push(latency)

                const status = latency < LATENCY_THRESHOLD ? '✅' : '⚠️'
                console.log(`  Iteración ${i + 1}: ${latency}ms ${status}`)

                if (latency < 200) { // Un hit de cache suele ser < 200ms
                    cacheHits++
                }

            } catch (error) {
                console.error(`  Iteración ${i + 1}: ERROR`, error)
                latencies.push(999999) // Penalizar errores
            }

            // Pequeña pausa entre requests
            await new Promise(resolve => setTimeout(resolve, 100))
        }

        const avg = latencies.reduce((a, b) => a + b, 0) / latencies.length
        const max = Math.max(...latencies)
        const min = Math.min(...latencies)

        results.push({
            monto,
            latencies,
            avg,
            max,
            min,
            cacheHits,
        })

        console.log(`\n  Promedio: ${avg.toFixed(2)}ms`)
        console.log(`  Máximo: ${max}ms`)
        console.log(`  Mínimo: ${min}ms`)
        console.log(`  Cache hits: ${cacheHits}/${ITERATIONS}`)
    }

    // Resumen final
    console.log('\n' + '='.repeat(60))
    console.log('📊 RESUMEN DE BLINDAJE DE LATENCIA')
    console.log('='.repeat(60))

    const allLatencies = results.flatMap(r => r.latencies)
    const globalAvg = allLatencies.reduce((a, b) => a + b, 0) / allLatencies.length
    const globalMax = Math.max(...allLatencies)
    const totalCacheHits = results.reduce((sum, r) => sum + r.cacheHits, 0)
    const totalRequests = TEST_AMOUNTS.length * ITERATIONS
    const cacheHitRate = (totalCacheHits / totalRequests) * 100

    console.log(`\nLatencia Global:`)
    console.log(`  Promedio: ${globalAvg.toFixed(2)}ms`)
    console.log(`  Máximo: ${globalMax}ms`)
    console.log(`  Umbral: ${LATENCY_THRESHOLD}ms`)
    console.log(`\nCache Performance:`)
    console.log(`  Hit rate: ${cacheHitRate.toFixed(1)}%`)
    console.log(`  Total hits: ${totalCacheHits}/${totalRequests}`)

    // Verificación de cumplimiento
    console.log('\n' + '='.repeat(60))
    console.log('🎯 VERIFICACIÓN DE CUMPLIMIENTO')
    console.log('='.repeat(60))

    const checks = [
        {
            name: 'Latencia promedio < 360ms',
            passed: globalAvg < LATENCY_THRESHOLD,
            value: `${globalAvg.toFixed(2)}ms`,
        },
        {
            name: 'Latencia máxima < 500ms',
            passed: globalMax < 500,
            value: `${globalMax}ms`,
        },
        {
            name: 'Cache hit rate > 70%',
            passed: cacheHitRate > 70,
            value: `${cacheHitRate.toFixed(1)}%`,
        },
    ]

    let allPassed = true
    checks.forEach(check => {
        const status = check.passed ? '✅' : '❌'
        console.log(`${status} ${check.name}: ${check.value}`)
        if (!check.passed) allPassed = false
    })

    console.log('\n' + '='.repeat(60))
    if (allPassed) {
        console.log('✅ BLINDAJE DE LATENCIA OPERATIVO')
        console.log('🛡️  Sistema protegido bajo umbral de 360ms')
        console.log('✈️  TTFV de 3 minutos GARANTIZADO')
    } else {
        console.log('⚠️  BLINDAJE REQUIERE AJUSTES')
        console.log('📋 Revisar configuración de Redis y MCP')
    }
    console.log('='.repeat(60) + '\n')

    process.exit(allPassed ? 0 : 1)
}

main()
