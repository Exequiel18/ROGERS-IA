/**
 * API: Generar Propuesta (Exploration Milestone)
 * POST /api/proposals/generate
 * 
 * Genera propuesta PDF y link de pago para Exploration Milestone
 */

import { NextRequest, NextResponse } from 'next/server'
import { getPDFGenerator } from '@/lib/services/pdf-generator'
import { getMercadoPagoMCPServer } from '@/lib/mercadopago/mcp-server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { clientId, userId, amount = 800, currency = 'USD' } = body

    if (!clientId || !userId) {
      return NextResponse.json(
        {
          success: false,
          error: 'clientId y userId son requeridos',
        },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    // Obtener información del cliente
    const { data: client } = await supabase
      .from('clients')
      .select('nombre, email')
      .eq('id', clientId)
      .single()

    if (!client) {
      return NextResponse.json(
        {
          success: false,
          error: 'Cliente no encontrado',
        },
        { status: 404 }
      )
    }

    // 1. Generar PDF de propuesta
    const pdfGenerator = getPDFGenerator()
    const proposalData = {
      clientName: client.nombre,
      clientEmail: client.email,
      amount,
      currency,
      description: 'Exploration Milestone - Instalación de Agente de Ventas IA (72h)',
      items: [
        {
          title: 'Hito de Exploración',
          description: 'Instalación de Agente de Ventas IA que califica leads y cierra con Link de Pago',
          quantity: 1,
          unitPrice: amount,
        },
      ],
      metadata: {
        client_id: clientId,
        user_id: userId,
        type: 'exploration_milestone',
      },
    }

    const pdfResult = await pdfGenerator.generateProposalPDF(proposalData)

    if (!pdfResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: pdfResult.error || 'Error generando PDF',
        },
        { status: 500 }
      )
    }

    // 2. Generar Link de Pago con MCP Server
    const mcpServer = getMercadoPagoMCPServer()
    const paymentResult = await mcpServer.processNaturalLanguageRequest(
      `crear link de pago de $${amount} ${currency} para Exploration Milestone`,
      {
        amount,
        currency,
        description: `Exploration Milestone - Rogers IA - $${amount} ${currency}`,
        metadata: {
          client_id: clientId,
          user_id: userId,
          proposal_type: 'exploration_milestone',
          generated_at: new Date().toISOString(),
        },
      }
    )

    if (!paymentResult.success || !paymentResult.result) {
      return NextResponse.json(
        {
          success: false,
          error: paymentResult.error || 'Error generando link de pago',
        },
        { status: 500 }
      )
    }

    const paymentLink = (paymentResult.result as any).payment_link
    const preferenceId = (paymentResult.result as any).preference_id

    // 3. Registrar propuesta en base de datos
    await supabase.from('agent_logs').insert({
      user_id: userId,
      client_id: clientId,
      tipo_evento: 'exploration_milestone_generated',
      metadata: {
        amount,
        currency,
        payment_link: paymentLink,
        preference_id: preferenceId,
        pdf_url: pdfResult.pdfUrl,
        generated_at: new Date().toISOString(),
      },
    })

    return NextResponse.json({
      success: true,
      proposal: {
        pdfUrl: pdfResult.pdfUrl,
        htmlContent: pdfResult.htmlContent,
      },
      payment: {
        link: paymentLink,
        preferenceId,
        amount,
        currency,
      },
    })
  } catch (error: any) {
    console.error('Error generando propuesta:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    )
  }
}












