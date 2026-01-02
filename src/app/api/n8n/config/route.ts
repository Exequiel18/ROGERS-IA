import { NextRequest, NextResponse } from 'next/server'
import { writeFile, readFile } from 'fs/promises'
import { join } from 'path'

/**
 * Endpoint para guardar configuración de n8n
 * Nota: En producción, esto debería guardarse en variables de entorno o base de datos
 */
export async function POST(request: NextRequest) {
  try {
    const { apiUrl, apiKey } = await request.json()

    if (!apiUrl) {
      return NextResponse.json(
        { success: false, message: 'URL de API requerida' },
        { status: 400 }
      )
    }

    // En desarrollo, guardar en .env.local
    // En producción, esto debería ir a variables de entorno del servidor
    const envPath = join(process.cwd(), '.env.local')

    try {
      let envContent = ''
      try {
        envContent = await readFile(envPath, 'utf-8')
      } catch {
        // Archivo no existe, crear nuevo
        envContent = ''
      }

      // Actualizar o agregar variables
      const lines = envContent.split('\n')
      let n8nUrlLine = -1
      let n8nKeyLine = -1

      for (let i = 0; i < lines.length; i++) {
        if (lines[i].startsWith('N8N_API_URL=')) {
          n8nUrlLine = i
        }
        if (lines[i].startsWith('N8N_API_KEY=')) {
          n8nKeyLine = i
        }
      }

      if (n8nUrlLine >= 0) {
        lines[n8nUrlLine] = `N8N_API_URL=${apiUrl}`
      } else {
        lines.push(`N8N_API_URL=${apiUrl}`)
      }

      if (apiKey) {
        if (n8nKeyLine >= 0) {
          lines[n8nKeyLine] = `N8N_API_KEY=${apiKey}`
        } else {
          lines.push(`N8N_API_KEY=${apiKey}`)
        }
      } else if (n8nKeyLine >= 0) {
        // Remover línea si no se proporciona API Key
        lines.splice(n8nKeyLine, 1)
      }

      await writeFile(envPath, lines.join('\n'), 'utf-8')

      return NextResponse.json({
        success: true,
        message: 'Configuración guardada correctamente',
      })
    } catch (fileError: any) {
      // Si no se puede escribir en .env.local, solo retornar éxito
      // En producción, esto se manejaría diferente
      return NextResponse.json({
        success: true,
        message:
          'Configuración recibida. Nota: En producción, configura las variables de entorno manualmente.',
        note: 'Configura N8N_API_URL y N8N_API_KEY en tus variables de entorno',
      })
    }
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Error al guardar configuración',
      },
      { status: 500 }
    )
  }
}

/**
 * Endpoint para obtener configuración actual
 */
export async function GET() {
  return NextResponse.json({
    success: true,
    config: {
      apiUrl: process.env.N8N_API_URL || '',
      hasApiKey: !!process.env.N8N_API_KEY,
    },
  })
}














