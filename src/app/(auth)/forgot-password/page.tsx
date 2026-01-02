'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      const { error: authError } = await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo: `${window.location.origin}/reset-password`,
        }
      )

      if (authError) {
        setError(authError.message)
        setLoading(false)
        return
      }

      setSuccess(true)
    } catch (err: any) {
      setError(err.message || 'Error al enviar email')
      setLoading(false)
    }
  }

  if (success) {
    return (
      <Card className="p-6 text-center">
        <h1 className="mb-4 text-2xl font-bold">Email enviado</h1>
        <p className="mb-4 text-muted-foreground">
          Te hemos enviado un email con instrucciones para restablecer tu
          contraseña.
        </p>
        <Link href="/login">
          <Button>Volver al login</Button>
        </Link>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Recuperar Contraseña</h1>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleResetPassword} className="space-y-4">
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            placeholder="tu@email.com"
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Enviando...' : 'Enviar Email de Recuperación'}
        </Button>
      </form>

      <div className="mt-6 text-center text-sm">
        <Link href="/login" className="text-muted-foreground hover:text-foreground">
          Volver al login
        </Link>
      </div>
    </Card>
  )
}








