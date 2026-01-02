import { WizardFiscal } from '@/components/fiscal/WizardFiscal'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function FiscalConfigPage() {
  const supabase = await createClient()

  // Verificar autenticación
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Configuración Fiscal</h1>
        <p className="text-muted-foreground mt-2">
          Asistente de cumplimiento AFIP/ARCA
        </p>
      </div>

      <WizardFiscal userId={user.id} />
    </div>
  )
}














