'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden')
      setLoading(false)
      return
    }

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres')
      setLoading(false)
      return
    }

    try {
      const supabase = createClient()
      
      if (!supabase) {
        setError('Error de configuración: Variables de Supabase no configuradas. Verifica tu archivo .env.local')
        setLoading(false)
        return
      }
      
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
          // En desarrollo, permitir login sin confirmación de email
          data: {
            skip_email_confirmation: process.env.NODE_ENV === 'development'
          }
        },
      })

      if (authError) {
        setError(authError.message)
        setLoading(false)
        return
      }

      if (data.user) {
        // En desarrollo, permitir login inmediato sin confirmación de email
        // En producción, Supabase enviará email de confirmación
        const needsEmailConfirmation = data.user.email_confirmed_at === null
        
        if (needsEmailConfirmation) {
          // Intentar iniciar sesión automáticamente si está en desarrollo
          const isDevelopment = process.env.NODE_ENV === 'development'
          
          if (isDevelopment) {
            // Auto-login en desarrollo
            const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
              email,
              password,
            })
            
            if (!loginError && loginData.user) {
              setSuccess(true)
              setTimeout(() => {
                router.push('/dashboard/onboarding')
              }, 1000)
              return
            }
          }
          
          setSuccess(true)
          setTimeout(() => {
            router.push('/dashboard/onboarding')
          }, 2000)
        } else {
          setSuccess(true)
          setTimeout(() => {
            router.push('/dashboard/onboarding')
          }, 1000)
        }
      }
    } catch (err: any) {
      setError(err.message || 'Error al registrarse')
      setLoading(false)
    }
  }

  if (success) {
    return (
      <Card className="p-6 text-center">
        <h1 className="mb-4 text-2xl font-bold">¡Registro exitoso!</h1>
        <p className="mb-4 text-muted-foreground">
          Te hemos enviado un email de confirmación. Redirigiendo al onboarding...
        </p>
        <Button onClick={() => router.push('/dashboard/onboarding')}>
          Continuar al Onboarding
        </Button>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Crear Cuenta</h1>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleRegister} className="space-y-4">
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

        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-medium">
            Contraseña
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            placeholder="Mínimo 6 caracteres"
          />
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-2 block text-sm font-medium"
          >
            Confirmar Contraseña
          </label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={6}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            placeholder="Repite tu contraseña"
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
        </Button>
      </form>

      <div className="mt-6 text-center text-sm">
        <span className="text-muted-foreground">¿Ya tienes cuenta? </span>
        <Link href="/login" className="font-medium text-primary hover:underline">
          Inicia sesión
        </Link>
      </div>
    </Card>
  )
}







