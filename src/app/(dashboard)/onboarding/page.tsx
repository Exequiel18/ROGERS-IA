import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { OnboardingWizard } from '@/components/onboarding/OnboardingWizard'

export default async function OnboardingPage() {
  const supabase = await createClient()

  // Verificar autenticación
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Verificar si ya completó onboarding
  const { data: userData } = await supabase
    .from('users')
    .select('cuit, whatsapp')
    .eq('id', user.id)
    .single()

  if (userData?.cuit && userData?.whatsapp) {
    // Ya completó onboarding, redirigir a dashboard
    redirect('/dashboard')
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-2">Bienvenido a ROGERS IA</h1>
          <p className="text-muted-foreground">
            Configura tu operador proactivo en menos de 5 minutos
          </p>
        </div>

        <OnboardingWizard userId={user.id} />
      </div>
    </div>
  )
}














