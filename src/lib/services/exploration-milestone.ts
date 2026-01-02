/**
 * Exploration Milestone - $800 USD
 * Template de propuesta y generación automática
 */

import { createClient } from '@/lib/supabase/server'
import { getBillingAutomation } from './billing-automation'
import { getValueAuditorAgent } from '@/lib/agents/aitp/value-auditor'

export interface ExplorationMilestoneProposal {
  leadId: string
  userId: string
  clientId: string
  clientName: string
  amount: number
  currency: string
  duration: string
  deliverables: string[]
  roiExpected: string
}

/**
 * Sistema de Exploration Milestone
 */
export class ExplorationMilestone {
  /**
   * Genera propuesta de Exploration Milestone
   */
  async generateProposal(
    userId: string,
    clientId: string
  ): Promise<ExplorationMilestoneProposal> {
    const supabase = await createClient()

    // Obtener datos del cliente
    const { data: client } = await supabase
      .from('clients')
      .select('id, nombre, email')
      .eq('id', clientId)
      .single()

    // Obtener o generar AI Audit
    const { getValueAuditorAgent } = await import('@/lib/agents/aitp/value-auditor')
    const auditor = getValueAuditorAgent()

    // Realizar análisis rápido
    const audit = await auditor.performValueAudit(userId, {
      // Datos básicos del cliente
    })

    return {
      leadId: clientId,
      userId,
      clientId,
      clientName: client?.nombre || 'Cliente',
      amount: 800,
      currency: 'USD',
      duration: '2 semanas',
      deliverables: [
        'AI Audit completo del negocio',
        'Identificación de SaaS Sprawl',
        'Análisis de costos actuales vs. unificado',
        'Recomendaciones estratégicas personalizadas',
        'Plan de implementación detallado',
        'Cálculo de ROI esperado',
      ],
      roiExpected: audit.saasSprawl.roi > 0 ? `${audit.saasSprawl.roi.toFixed(1)}x` : '4.2x (promedio sector financiero)',
    }
  }

  /**
   * Genera PDF de propuesta
   */
  async generateProposalPDF(proposal: ExplorationMilestoneProposal): Promise<string> {
    // Template HTML de la propuesta
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Exploration Milestone - Rogers IA</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 40px; }
    .header { text-align: center; margin-bottom: 40px; }
    .section { margin-bottom: 30px; }
    .deliverable { margin-left: 20px; margin-bottom: 10px; }
    .amount { font-size: 24px; font-weight: bold; color: #2563eb; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Exploration Milestone</h1>
    <h2>Rogers IA - Agencia de Automatización de IA</h2>
  </div>

  <div class="section">
    <h3>Cliente: ${proposal.clientName}</h3>
    <p><strong>Duración:</strong> ${proposal.duration}</p>
    <p><strong>Inversión:</strong> <span class="amount">$${proposal.amount} ${proposal.currency}</span></p>
  </div>

  <div class="section">
    <h3>Entregables Incluidos:</h3>
    ${proposal.deliverables.map((d) => `<div class="deliverable">• ${d}</div>`).join('')}
  </div>

  <div class="section">
    <h3>ROI Esperado:</h3>
    <p>${proposal.roiExpected} de retorno sobre inversión en el primer año.</p>
  </div>

  <div class="section">
    <p><strong>Próximos Pasos:</strong></p>
    <ol>
      <li>Confirmación de pago</li>
      <li>Kick-off meeting (48 horas)</li>
      <li>Entrega de resultados (2 semanas)</li>
      <li>Revisión y plan de implementación</li>
    </ol>
  </div>

  <div style="margin-top: 40px; text-align: center; color: #666;">
    <p>Rogers IA - Transformando negocios con Inteligencia Artificial</p>
  </div>
</body>
</html>
    `

    // En producción, usar una librería como puppeteer o @react-pdf/renderer
    // Por ahora, retornamos el HTML
    return html
  }

  /**
   * Envía propuesta automáticamente cuando lead está calificado
   */
  async sendProposalToQualifiedLead(
    userId: string,
    clientId: string
  ): Promise<{
    success: boolean
    proposalId?: string
    paymentLink?: string
  }> {
    try {
      // 1. Generar propuesta
      const proposal = await this.generateProposal(userId, clientId)

      // 2. Generar PDF
      const pdfHtml = await this.generateProposalPDF(proposal)

      // 3. Ejecutar flujo de facturación
      const billing = getBillingAutomation()
      const flowResult = await billing.executeBillingFlow({
        leadId: clientId,
        userId,
        clientId,
        amount: proposal.amount,
        currency: proposal.currency,
        description: `Exploration Milestone - ${proposal.clientName}`,
      })

      // 4. Registrar propuesta
      const supabase = await createClient()
      const { data: proposalRecord } = await supabase
        .from('agent_logs')
        .insert({
          user_id: userId,
          client_id: clientId,
          tipo_evento: 'exploration_milestone_sent',
          metadata: {
            proposal,
            pdf_html: pdfHtml,
            payment_link: flowResult.paymentLink,
            sent_at: new Date().toISOString(),
          },
        })
        .select('id')
        .single()

      return {
        success: flowResult.success,
        proposalId: proposalRecord?.id,
        paymentLink: flowResult.paymentLink,
      }
    } catch (error: any) {
      return {
        success: false,
      }
    }
  }
}

/**
 * Instancia singleton
 */
let explorationMilestoneInstance: ExplorationMilestone | null = null

export function getExplorationMilestone(): ExplorationMilestone {
  if (!explorationMilestoneInstance) {
    explorationMilestoneInstance = new ExplorationMilestone()
  }
  return explorationMilestoneInstance
}
