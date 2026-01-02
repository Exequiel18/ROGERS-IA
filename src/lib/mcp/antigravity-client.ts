// src/lib/mcp/antigravity-client.ts
import { redisCache, type PaymentValidation } from '@/lib/cache/redis-client'

const MCP_TIMEOUT = 360 // 360ms - latencia crítica
const N8N_MCP_ENDPOINT = process.env.N8N_MCP_ENDPOINT || 'https://n8n-instance.app.n8n.cloud'

/**
 * Cliente MCP para validar con Antigravity (N8N)
 * Implementa fallback a cache si latencia > 360ms
 */
export class AntigravityMCPClient {
    /**
     * Validar pago con protección de margen
     * @param monto - Monto bruto del pago
     * @param userId - ID del usuario
     * @returns Validación con monto neto calculado
     */
    async validatePayment(
        monto: number,
        userId: string
    ): Promise<PaymentValidation> {
        const startTime = Date.now()

        try {
            // 1. Intentar obtener desde cache primero
            const cached = await redisCache.getPaymentValidation(monto)
            if (cached) {
                const latency = Date.now() - startTime
                console.log(`[MCP] Cache hit - Latency: ${latency}ms`)
                return cached
            }

            // 2. Llamar a MCP server con timeout
            const controller = new AbortController()
            const timeoutId = setTimeout(() => controller.abort(), MCP_TIMEOUT)

            const response = await fetch(`${N8N_MCP_ENDPOINT}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ monto, userId }),
                signal: controller.signal,
            })

            clearTimeout(timeoutId)

            if (!response.ok) {
                throw new Error(`MCP validation failed: ${response.statusText}`)
            }

            const validation: PaymentValidation = await response.json()
            const latency = Date.now() - startTime

            // 3. Validar que se aplicó comisión
            if (!validation.margin_protected) {
                throw new Error('CRÍTICO: Antigravity bloqueó - Falta deducir comisión MP 3.5%')
            }

            // 4. Cachear resultado para futuros requests
            await redisCache.setPaymentValidation(monto, validation)
            console.log(`[MCP] Cache SET for monto: ${monto}`)

            console.log(`[MCP] Validation successful - Latency: ${latency}ms`)

            // 5. Alertar si latencia excede umbral
            if (latency > MCP_TIMEOUT) {
                console.warn(`[MCP] WARNING: Latency ${latency}ms exceeded threshold ${MCP_TIMEOUT}ms`)
            }

            return validation

        } catch (error) {
            const latency = Date.now() - startTime

            // Fallback a cache si timeout o error
            if (error instanceof Error && error.name === 'AbortError') {
                console.warn(`[MCP] Timeout after ${MCP_TIMEOUT}ms - Falling back to cache`)

                const cached = await redisCache.getPaymentValidation(monto)
                if (cached) {
                    return cached
                }

                // Si no hay cache, calcular localmente
                return this.calculateLocalValidation(monto)
            }

            console.error('[MCP] Validation error:', error)

            // Fallback a cálculo local
            return this.calculateLocalValidation(monto)
        }
    }

    /**
     * Verificar si se requiere handoff humano
     * @param conversationId - ID de la conversación
     * @returns Si requiere handoff y razón
     */
    async checkHandoffRequired(
        conversationId: string
    ): Promise<HandoffCheck> {
        try {
            const controller = new AbortController()
            const timeoutId = setTimeout(() => controller.abort(), MCP_TIMEOUT)

            const response = await fetch(`${N8N_MCP_ENDPOINT}/webhook/mcp/check-handoff`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ conversationId }),
                signal: controller.signal,
            })

            clearTimeout(timeoutId)

            if (!response.ok) {
                throw new Error(`Handoff check failed: ${response.statusText}`)
            }

            return await response.json()

        } catch (error) {
            console.error('[MCP] Handoff check error:', error)

            // Fallback: no requiere handoff por defecto
            return {
                requiresHandoff: false,
                reason: null,
                confidence: 0,
            }
        }
    }

    /**
     * Cálculo local de validación (fallback)
     * Se usa cuando MCP no responde o timeout
     */
    private calculateLocalValidation(monto: number): PaymentValidation {
        const MERCADOPAGO_COMMISSION = 0.035
        const comisionMP = monto * MERCADOPAGO_COMMISSION
        const montoNeto = monto - comisionMP

        console.log('[MCP] Using local calculation fallback')

        return {
            monto_bruto: monto,
            comision_mp: comisionMP,
            monto_neto: montoNeto,
            margin_protected: true,
            validation_passed: true,
            timestamp: new Date().toISOString(),
        }
    }
}

// Tipos
export interface HandoffCheck {
    requiresHandoff: boolean
    reason: string | null
    confidence: number
}

// Singleton instance
export const antigravityMCP = new AntigravityMCPClient()
