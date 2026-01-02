'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function GeneratePaymentLink() {
  const [amount, setAmount] = useState('1000')
  const [description, setDescription] = useState('Servicio ROGERS IA')
  const [loading, setLoading] = useState(false)
  const [paymentLink, setPaymentLink] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = async () => {
    setLoading(true)
    setError(null)
    setPaymentLink(null)

    try {
      // Generar link de pago
      const paymentResponse = await fetch('/api/mercadopago/create-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parseFloat(amount),
          description,
        }),
      })

      const data = await paymentResponse.json()

      if (!paymentResponse.ok) {
        throw new Error(data.error || 'Error generando link de pago')
      }

      setPaymentLink(data.paymentLink)
      
      // Si es primera victoria, mostrar confetti
      if (data.esPrimeraVictoria) {
        console.log('🎉 ¡Primera victoria!')
      }
    } catch (err: any) {
      setError(err.message || 'Error generando link de pago')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    if (paymentLink) {
      navigator.clipboard.writeText(paymentLink)
      alert('Link copiado al portapapeles!')
    }
  }

  return (
    <Card className="bg-[#1a1a1a] border-[#333]">
      <CardHeader>
        <CardTitle className="text-white">💰 Generar Link de Pago</CardTitle>
        <p className="text-sm text-gray-400 mt-2">
          Genera un link de Mercado Pago para cobrar ahora mismo
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="amount" className="text-white">
            Monto (ARS)
          </Label>
          <Input
            id="amount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="bg-[#121212] border-[#333] text-white h-14"
            placeholder="1000"
            min="1"
          />
        </div>

        <div>
          <Label htmlFor="description" className="text-white">
            Descripción
          </Label>
          <Input
            id="description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="bg-[#121212] border-[#333] text-white h-14"
            placeholder="Servicio ROGERS IA"
          />
        </div>

        <Button
          onClick={handleGenerate}
          disabled={loading || !amount || !description}
          className="w-full h-14 bg-green-600 hover:bg-green-700 text-white"
        >
          {loading ? 'Generando...' : '💰 Generar Link de Pago'}
        </Button>

        {error && (
          <div className="p-3 bg-red-900/20 border border-red-500 rounded-md">
            <p className="text-red-400 text-sm">❌ {error}</p>
            {error.includes('MERCADOPAGO') && (
              <p className="text-xs text-red-300 mt-2">
                💡 Necesitas configurar MERCADOPAGO_ACCESS_TOKEN en .env.local
              </p>
            )}
          </div>
        )}

        {paymentLink && (
          <div className="p-4 bg-green-900/20 border border-green-500 rounded-md space-y-3">
            <p className="text-green-400 font-semibold">✅ ¡Link generado!</p>
            <div className="flex gap-2">
              <Input
                value={paymentLink}
                readOnly
                className="bg-[#121212] border-[#333] text-white text-xs"
              />
              <Button
                onClick={copyToClipboard}
                variant="outline"
                className="h-14 whitespace-nowrap"
              >
                📋 Copiar
              </Button>
            </div>
            <Button
              asChild
              className="w-full h-14 bg-green-600 hover:bg-green-700"
            >
              <a href={paymentLink} target="_blank" rel="noopener noreferrer">
                🚀 Abrir Link de Pago
              </a>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

