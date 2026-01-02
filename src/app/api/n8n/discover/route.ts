import { NextResponse } from 'next/server'
import { discoverN8NInstances } from '@/lib/n8n/integration'

/**
 * Endpoint para descubrir instancias de n8n automáticamente
 */
export async function POST() {
  try {
    const instances = await discoverN8NInstances()

    return NextResponse.json({
      success: true,
      instances: instances || [],
      message: `Se encontraron ${instances.length} instancia(s) de n8n`,
    })
  } catch (error: any) {
    console.error('Error descubriendo instancias n8n:', error)
    return NextResponse.json(
      {
        success: false,
        instances: [],
        message: error.message || 'Error descubriendo instancias',
      },
      { status: 500 }
    )
  }
}

/**
 * También permitir GET para facilitar el descubrimiento
 */
export async function GET() {
  return POST()
}

