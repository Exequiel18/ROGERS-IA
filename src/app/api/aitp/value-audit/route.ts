import { NextRequest, NextResponse } from 'next/server'
import { getValueAuditorAgent } from '@/lib/agents/aitp/value-auditor'
import { createClient } from '@/lib/supabase/server'

/**
 * API para realizar AI Audit (Pre-venta Estratégica)
 * Vende claridad, no bots
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, clientData } = body

    if (!userId) {
      return NextResponse.json(
        { error: 'userId requerido' },
        { status: 400 }
      )
    }

    // Verificar autenticación
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user || user.id !== userId) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    // Realizar Value Audit
    const auditor = getValueAuditorAgent()
    const auditReport = await auditor.performValueAudit(userId, clientData || {})

    return NextResponse.json({
      success: true,
      report: auditReport,
      message: 'AI Audit completado. El cliente puede ahorrar hasta $' +
        auditReport.saasSprawl.potentialSavings.toLocaleString('en-US') +
        ' USD anuales.',
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error realizando AI Audit',
      },
      { status: 500 }
    )
  }
}













