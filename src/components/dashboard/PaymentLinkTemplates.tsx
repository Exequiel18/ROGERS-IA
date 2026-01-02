'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface Template {
  name: string
  monto: number
  descripcion: string
  mensajeWhatsApp: string
  mensajeRedes: string
}

const TEMPLATES: Template[] = [
  {
    name: 'Consulta 1 hora',
    monto: 10000,
    descripcion: 'Consulta profesional - 1 hora',
    mensajeWhatsApp: `🚀 Nueva forma de pago disponible!\n\nConsulta profesional de 1 hora.\n\nPagar aquí: [LINK]`,
    mensajeRedes: `🚀 Nueva forma de pago disponible! 💳\n\nConsulta profesional de 1 hora.\n\nPaga de forma rápida y segura con Mercado Pago.\n\n[LINK]`,
  },
  {
    name: 'Servicio básico',
    monto: 5000,
    descripcion: 'Servicio ROGERS IA',
    mensajeWhatsApp: `Hola! 👋\n\nPodés pagar este servicio de forma rápida:\n\n[LINK]\n\nCualquier consulta avisame!`,
    mensajeRedes: `💳 Pago rápido disponible!\n\nServicio ROGERS IA\n\n[LINK]`,
  },
  {
    name: 'Producto digital',
    monto: 3000,
    descripcion: 'Producto digital - Descarga inmediata',
    mensajeWhatsApp: `✅ Tu producto está listo!\n\nPaga aquí para descargar:\n\n[LINK]`,
    mensajeRedes: `🎁 Producto disponible!\n\nDescarga inmediata después del pago.\n\n[LINK]`,
  },
  {
    name: 'Seña/Reserva',
    monto: 5000,
    descripcion: 'Seña de reserva',
    mensajeWhatsApp: `📅 Para confirmar tu reserva, podés dejar una seña:\n\n[LINK]\n\nGracias!`,
    mensajeRedes: `📅 Confirma tu reserva con una seña\n\n[LINK]`,
  },
]

export function PaymentLinkTemplates() {
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null)
  const [paymentLink, setPaymentLink] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const handleGenerate = async (template: Template) => {
    setLoading(true)
    try {
      const response = await fetch('/api/mercadopago/create-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: template.monto,
          description: template.descripcion,
        }),
      })

      const data = await response.json()
      if (data.paymentLink) {
        setPaymentLink(data.paymentLink)
        setSelectedTemplate(template)
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const copyMessage = (message: string) => {
    const finalMessage = message.replace('[LINK]', paymentLink)
    navigator.clipboard.writeText(finalMessage)
    alert('Mensaje copiado! Pegalo en WhatsApp/redes')
  }

  return (
    <Card className="bg-[#1a1a1a] border-[#333]">
      <CardHeader>
        <CardTitle className="text-white">📋 Plantillas Rápidas para Vender</CardTitle>
        <p className="text-sm text-gray-400 mt-2">
          Templates listos para generar links y compartir
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 md:grid-cols-2">
          {TEMPLATES.map((template, idx) => (
            <div
              key={idx}
              className="p-4 border border-[#333] rounded-md bg-[#121212] hover:border-green-500 transition"
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="text-white font-semibold">{template.name}</h3>
                  <p className="text-green-400 text-lg font-bold">${template.monto.toLocaleString()} ARS</p>
                </div>
                <Button
                  onClick={() => handleGenerate(template)}
                  disabled={loading}
                  className="h-10 bg-green-600 hover:bg-green-700"
                  size="sm"
                >
                  Generar
                </Button>
              </div>
              <p className="text-gray-400 text-sm">{template.descripcion}</p>
            </div>
          ))}
        </div>

        {paymentLink && selectedTemplate && (
          <div className="p-4 bg-green-900/20 border border-green-500 rounded-md space-y-3 mt-4">
            <p className="text-green-400 font-semibold">✅ Link generado!</p>
            
            <div className="space-y-2">
              <div>
                <label className="text-white text-sm font-medium">Link de pago:</label>
                <div className="flex gap-2 mt-1">
                  <input
                    value={paymentLink}
                    readOnly
                    className="flex-1 bg-[#121212] border border-[#333] text-white text-xs p-2 rounded"
                  />
                  <Button
                    onClick={() => {
                      navigator.clipboard.writeText(paymentLink)
                      alert('Link copiado!')
                    }}
                    variant="outline"
                    size="sm"
                  >
                    📋 Copiar Link
                  </Button>
                </div>
              </div>

              <div>
                <label className="text-white text-sm font-medium">Mensaje para WhatsApp:</label>
                <div className="flex gap-2 mt-1">
                  <textarea
                    value={selectedTemplate.mensajeWhatsApp.replace('[LINK]', paymentLink)}
                    readOnly
                    rows={3}
                    className="flex-1 bg-[#121212] border border-[#333] text-white text-sm p-2 rounded"
                  />
                  <Button
                    onClick={() => copyMessage(selectedTemplate.mensajeWhatsApp)}
                    variant="outline"
                    size="sm"
                  >
                    📱 Copiar
                  </Button>
                </div>
              </div>

              <div>
                <label className="text-white text-sm font-medium">Mensaje para redes:</label>
                <div className="flex gap-2 mt-1">
                  <textarea
                    value={selectedTemplate.mensajeRedes.replace('[LINK]', paymentLink)}
                    readOnly
                    rows={3}
                    className="flex-1 bg-[#121212] border border-[#333] text-white text-sm p-2 rounded"
                  />
                  <Button
                    onClick={() => copyMessage(selectedTemplate.mensajeRedes)}
                    variant="outline"
                    size="sm"
                  >
                    📱 Copiar
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                asChild
                className="flex-1 h-12 bg-green-600 hover:bg-green-700"
              >
                <a href={paymentLink} target="_blank" rel="noopener noreferrer">
                  🚀 Abrir Link de Pago
                </a>
              </Button>
              <Button
                onClick={() => {
                  setPaymentLink('')
                  setSelectedTemplate(null)
                }}
                variant="outline"
                className="h-12"
              >
                Nuevo
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}




