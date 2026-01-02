import { NextRequest, NextResponse } from 'next/server'
import { getAgenticActivator } from '@/lib/integrations/n8n/agentic-activator'

/**
 * API para activar el sistema agéntico
 * Pone todos los agentes en modo Always-On
 */
export async function POST(_request: NextRequest) {
  try {
    const activator = getAgenticActivator()
    const result = await activator.activate()

    return NextResponse.json({
      success: result.success,
      status: result.status,
      errors: result.errors,
      message: result.success
        ? 'Sistema agéntico activado exitosamente. Modo Always-On activo.'
        : 'Sistema agéntico activado con errores. Revisa los errores para más detalles.',
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error activando sistema agéntico',
      },
      { status: 500 }
    )
  }
}

/**
 * Obtiene estado del sistema agéntico
 */
export async function GET() {
  try {
    const activator = getAgenticActivator()
    const status = activator.getStatus()
    const connections = await activator.verifyConnections()

    return NextResponse.json({
      status,
      connections,
      mode: 'Always-On',
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        error: error.message || 'Error obteniendo estado',
      },
      { status: 500 }
    )
  }
}













