import { NextResponse } from 'next/server'

/**
 * Endpoint para verificar el estado de configuración del sistema
 * Útil para mostrar modo limitado cuando faltan variables de entorno
 */
export async function GET() {
  try {
    const config = {
      supabase:
        !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
        !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      mercadopago:
        !!process.env.MERCADOPAGO_ACCESS_TOKEN &&
        !!process.env.MERCADOPAGO_PUBLIC_KEY,
      n8n: !!process.env.N8N_API_URL && !!process.env.N8N_API_KEY,
      whatsapp:
        !!process.env.WHATSAPP_ACCESS_TOKEN &&
        !!process.env.WHATSAPP_PHONE_NUMBER_ID,
      openai: !!process.env.OPENAI_API_KEY,
      afip:
        !!process.env.AFIP_CUIT &&
        !!process.env.AFIP_CERT_PATH &&
        !!process.env.AFIP_KEY_PATH,
    }

    const allConfigured = Object.values(config).every(Boolean)
    const configuredCount = Object.values(config).filter(Boolean).length
    const totalCount = Object.keys(config).length

    return NextResponse.json({
      success: true,
      config,
      allConfigured,
      configuredCount,
      totalCount,
      percentage: Math.round((configuredCount / totalCount) * 100),
      missing: Object.entries(config)
        .filter(([, value]) => !value)
        .map(([key]) => key),
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error verificando configuración',
      },
      { status: 500 }
    )
  }
}


