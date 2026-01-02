// src/lib/cache/redis-client.ts
import { Redis } from '@upstash/redis'

/**
 * Cliente Redis para cache de baja latencia
 * Usado como fallback cuando MCP server > 360ms
 */
export class RedisCacheClient {
    private redis: Redis

    constructor() {
        this.redis = new Redis({
            url: process.env.UPSTASH_REDIS_URL!,
            token: process.env.UPSTASH_REDIS_TOKEN!,
        })
    }

    /**
     * Obtener validación de pago desde cache
     * @param monto - Monto bruto del pago
     * @returns Validación cacheada o null
     */
    async getPaymentValidation(monto: number): Promise<PaymentValidation | null> {
        const cacheKey = `payment:validation:${monto}`

        try {
            const cached = await this.redis.get<PaymentValidation>(cacheKey)

            if (cached) {
                console.log('[Cache HIT] Payment validation retrieved from Redis')
                return cached
            }

            return null
        } catch (error) {
            console.error('[Cache ERROR] Failed to get from Redis:', error)
            return null
        }
    }

    /**
     * Guardar validación de pago en cache
     * @param monto - Monto bruto
     * @param validation - Resultado de validación
     * @param ttl - Time to live en segundos (default: 1 hora)
     */
    async setPaymentValidation(
        monto: number,
        validation: PaymentValidation,
        ttl: number = 3600
    ): Promise<void> {
        const cacheKey = `payment:validation:${monto}`

        try {
            await this.redis.setex(cacheKey, ttl, validation)
            console.log('[Cache SET] Payment validation cached for', ttl, 'seconds')
        } catch (error) {
            console.error('[Cache ERROR] Failed to set in Redis:', error)
        }
    }

    /**
     * Obtener contexto RAG desde cache
     * @param query - Query de búsqueda
     * @param userId - ID del usuario
     * @returns Contexto cacheado o null
     */
    async getRAGContext(query: string, userId: string): Promise<RAGContext | null> {
        const queryHash = this.hashQuery(query)
        const cacheKey = `rag:context:${userId}:${queryHash}`

        try {
            const cached = await this.redis.get<RAGContext>(cacheKey)

            if (cached) {
                console.log('[Cache HIT] RAG context retrieved from Redis')
                return cached
            }

            return null
        } catch (error) {
            console.error('[Cache ERROR] Failed to get RAG context:', error)
            return null
        }
    }

    /**
     * Guardar contexto RAG en cache
     * @param query - Query de búsqueda
     * @param userId - ID del usuario
     * @param context - Contexto RAG
     * @param ttl - Time to live en segundos (default: 1 hora)
     */
    async setRAGContext(
        query: string,
        userId: string,
        context: RAGContext,
        ttl: number = 3600
    ): Promise<void> {
        const queryHash = this.hashQuery(query)
        const cacheKey = `rag:context:${userId}:${queryHash}`

        try {
            await this.redis.setex(cacheKey, ttl, context)
            console.log('[Cache SET] RAG context cached for', ttl, 'seconds')
        } catch (error) {
            console.error('[Cache ERROR] Failed to set RAG context:', error)
        }
    }

    /**
     * Hash simple para queries (para keys de cache)
     */
    private hashQuery(query: string): string {
        let hash = 0
        for (let i = 0; i < query.length; i++) {
            const char = query.charCodeAt(i)
            hash = ((hash << 5) - hash) + char
            hash = hash & hash // Convert to 32bit integer
        }
        return Math.abs(hash).toString(36)
    }
}

// Tipos
export interface PaymentValidation {
    monto_bruto: number
    comision_mp: number
    monto_neto: number
    margin_protected: boolean
    validation_passed: boolean
    timestamp: string
}

export interface RAGContext {
    fragments: Array<{
        contenido: string
        metadata: Record<string, unknown>
        similarity: number
    }>
    query: string
    timestamp: string
}

// Singleton instance
export const redisCache = new RedisCacheClient()
