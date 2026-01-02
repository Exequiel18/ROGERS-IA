/**
 * Endpoint de diagnóstico de conexiones
 * GET /api/healthcheck/connection
 */

import { NextResponse } from 'next/server'
import { diagnoseSupabaseConnection, diagnoseConnectionError } from '@/lib/utils/connection-handler'
import { checkMultipleConnectivity } from '@/lib/utils/retry'

export async function GET() {
  try {
    const diagnostics: Array<{
      service: string
      connected: boolean
      error?: string
      suggestions: string[]
      latency?: number
    }> = []

    // Diagnosticar Supabase
    const supabaseDiagnostic = await diagnoseSupabaseConnection()
    diagnostics.push(supabaseDiagnostic)

    // Verificar otros servicios si están configurados
    const endpoints: Array<{ name: string; url: string }> = []

    if (process.env.N8N_API_URL) {
      endpoints.push({
        name: 'n8n',
        url: process.env.N8N_API_URL,
      })
    }

    if (endpoints.length > 0) {
      const connectivityResults = await checkMultipleConnectivity(endpoints, 10000)

      for (const [name, result] of Object.entries(connectivityResults)) {
        const diagnostic = result.connected
          ? {
              service: name,
              connected: true,
              latency: result.latency,
              suggestions: [],
            }
          : {
              service: name,
              connected: false,
              error: result.error,
              suggestions: diagnoseConnectionError(new Error(result.error || '')).suggestions,
            }

        diagnostics.push(diagnostic)
      }
    }

    const allConnected = diagnostics.every((d) => d.connected)
    const status = allConnected ? 200 : 503

    return NextResponse.json(
      {
        status: allConnected ? 'healthy' : 'degraded',
        timestamp: new Date().toISOString(),
        diagnostics,
        summary: {
          total: diagnostics.length,
          connected: diagnostics.filter((d) => d.connected).length,
          failed: diagnostics.filter((d) => !d.connected).length,
        },
      },
      { status }
    )
  } catch (error: any) {
    return NextResponse.json(
      {
        status: 'error',
        error: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    )
  }
}












