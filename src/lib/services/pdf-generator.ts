/**
 * Generador de PDFs para Propuestas
 * Exploration Milestone y otras propuestas
 */

import { createClient } from '@/lib/supabase/server'

export interface ProposalData {
  clientName: string
  clientEmail?: string
  amount: number
  currency: string
  description: string
  items?: Array<{
    title: string
    description: string
    quantity: number
    unitPrice: number
  }>
  metadata?: Record<string, unknown>
}

/**
 * Generador de PDFs
 */
export class PDFGenerator {
  /**
   * Genera PDF de propuesta (Exploration Milestone)
   * 
   * Nota: En producción, usar una librería como pdfkit, puppeteer, o un servicio externo
   * Por ahora, generamos HTML que se puede convertir a PDF
   */
  async generateProposalPDF(data: ProposalData): Promise<{
    success: boolean
    pdfUrl?: string
    htmlContent?: string
    error?: string
  }> {
    try {
      // Generar HTML de la propuesta
      const htmlContent = this.generateProposalHTML(data)

      // En producción, aquí convertiríamos el HTML a PDF
      // Por ahora, retornamos el HTML y la URL donde se puede ver
      const supabase = await createClient()

      // Guardar propuesta en base de datos
      const { data: proposal, error } = await supabase
        .from('agent_logs')
        .insert({
          tipo_evento: 'propuesta_generada',
          metadata: {
            client_name: data.clientName,
            amount: data.amount,
            currency: data.currency,
            description: data.description,
            items: data.items,
            generated_at: new Date().toISOString(),
            html_content: htmlContent,
          },
        })
        .select()
        .single()

      if (error) {
        return {
          success: false,
          error: error.message,
        }
      }

      // En producción, aquí subiríamos el PDF a storage y retornaríamos la URL
      // Por ahora, retornamos el HTML para que se pueda convertir
      return {
        success: true,
        htmlContent,
        pdfUrl: `/api/proposals/${proposal.id}/pdf`, // URL ficticia, implementar endpoint
      }
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      }
    }
  }

  /**
   * Genera HTML de la propuesta
   */
  private generateProposalHTML(data: ProposalData): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Propuesta - Rogers IA</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      text-align: center;
      border-bottom: 2px solid #0066cc;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .client-info {
      margin-bottom: 30px;
    }
    .items {
      margin: 30px 0;
    }
    .item {
      border-bottom: 1px solid #eee;
      padding: 15px 0;
    }
    .total {
      text-align: right;
      font-size: 24px;
      font-weight: bold;
      margin-top: 30px;
      padding-top: 20px;
      border-top: 2px solid #0066cc;
    }
    .footer {
      margin-top: 50px;
      text-align: center;
      color: #666;
      font-size: 12px;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>ROGERS IA</h1>
    <p>Propuesta de Servicios</p>
  </div>

  <div class="client-info">
    <h2>Cliente</h2>
    <p><strong>Nombre:</strong> ${data.clientName}</p>
    ${data.clientEmail ? `<p><strong>Email:</strong> ${data.clientEmail}</p>` : ''}
  </div>

  <div class="description">
    <h2>Descripción</h2>
    <p>${data.description}</p>
  </div>

  ${data.items && data.items.length > 0 ? `
  <div class="items">
    <h2>Items</h2>
    ${data.items.map((item) => `
      <div class="item">
        <h3>${item.title}</h3>
        <p>${item.description}</p>
        <p><strong>Cantidad:</strong> ${item.quantity}</p>
        <p><strong>Precio unitario:</strong> $${item.unitPrice.toLocaleString('es-AR')} ${data.currency}</p>
        <p><strong>Subtotal:</strong> $${(item.quantity * item.unitPrice).toLocaleString('es-AR')} ${data.currency}</p>
      </div>
    `).join('')}
  </div>
  ` : ''}

  <div class="total">
    <p>Total: $${data.amount.toLocaleString('es-AR')} ${data.currency}</p>
  </div>

  <div class="footer">
    <p>ROGERS IA - Tu tienda vende sola 24/7</p>
    <p>Esta propuesta fue generada automáticamente por nuestro sistema de IA.</p>
  </div>
</body>
</html>
    `.trim()
  }
}

/**
 * Instancia singleton
 */
let pdfGeneratorInstance: PDFGenerator | null = null

export function getPDFGenerator(): PDFGenerator {
  if (!pdfGeneratorInstance) {
    pdfGeneratorInstance = new PDFGenerator()
  }
  return pdfGeneratorInstance
}












