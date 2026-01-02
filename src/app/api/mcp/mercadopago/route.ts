/**
 * API MCP Server de Mercado Pago
 * POST /api/mcp/mercadopago
 * Permite invocar funciones de Mercado Pago en lenguaje natural
 */

import { NextRequest, NextResponse } from 'next/server'
import { getMercadoPagoMCPServer } from '@/lib/mercadopago/mcp-server'

/**
 * Ejecuta herramienta MCP
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { tool, parameters, naturalLanguage } = body

    const mcpServer = getMercadoPagoMCPServer()

    // Si es lenguaje natural, procesarlo
    if (naturalLanguage) {
      const result = await mcpServer.processNaturalLanguageRequest(naturalLanguage, parameters)

      return NextResponse.json({
        success: result.success,
        result: result.result,
        toolUsed: result.toolUsed,
        error: result.error,
      })
    }

    // Si es herramienta específica, ejecutarla
    if (tool) {
      const result = await mcpServer.executeTool({
        tool,
        parameters: parameters || {},
      })

      return NextResponse.json({
        success: result.success,
        result: result.result,
        error: result.error,
      })
    }

    return NextResponse.json(
      {
        success: false,
        error: 'tool o naturalLanguage requerido',
      },
      { status: 400 }
    )
  } catch (error: any) {
    console.error('Error ejecutando MCP tool:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    )
  }
}

/**
 * GET para listar herramientas disponibles
 */
export async function GET() {
  const mcpServer = getMercadoPagoMCPServer()
  const tools = mcpServer.getAvailableTools()

  return NextResponse.json({
    success: true,
    server: 'Mercado Pago MCP Server',
    tools,
    usage: {
      naturalLanguage: 'POST con { "naturalLanguage": "crear link de pago de $1000 ARS para Exploration Milestone" }',
      tool: 'POST con { "tool": "create_payment_link", "parameters": { "amount": 1000, "description": "..." } }',
    },
  })
}












