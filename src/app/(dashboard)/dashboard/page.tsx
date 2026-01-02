import { MagicNumbers } from '@/components/dashboard/MagicNumbers'
import { ROIDashboard } from '@/components/dashboard/ROIDashboard'
import { RealtimeDashboard } from '@/components/dashboard/RealtimeDashboard'
import { SurvivalDashboard } from '@/components/dashboard/SurvivalDashboard'
import { ROISimulator } from '@/components/dashboard/ROISimulator'
import { BadgesCard } from '@/components/dashboard/BadgesCard'
import { InterrupcionesResumen } from '@/components/dashboard/InterrupcionesResumen'
import { GeneratePaymentLink } from '@/components/dashboard/GeneratePaymentLink'
import { PaymentLinkTemplates } from '@/components/dashboard/PaymentLinkTemplates'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function DashboardPage() {
  return (
    <div className="container mx-auto px-4 py-8 bg-[#121212] min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Dashboard - Rogers IA</h1>
        <p className="text-gray-400 mt-2">
          Sistema de ventas autónomo - Trinomio Digital operativo
        </p>
      </div>

      {/* PLANTILLAS RÁPIDAS PARA VENDER - PRIORIDAD MÁXIMA */}
      <div className="mb-8">
        <PaymentLinkTemplates />
      </div>

      {/* GENERAR LINK DE PAGO PERSONALIZADO */}
      <div className="mb-8">
        <GeneratePaymentLink />
      </div>

      {/* Dashboard de Supervivencia - Capacidad Cerebral */}
      <div className="mb-8">
        <SurvivalDashboard />
      </div>

      {/* Badges de Éxito - Modelo Hook */}
      <div className="mb-8">
        <BadgesCard />
      </div>

      {/* Resumen de Interrupciones Bloqueadas */}
      <div className="mb-8">
        <InterrupcionesResumen />
      </div>

      {/* ROI Dashboard */}
      <div className="mb-8">
        <ROIDashboard />
      </div>

      {/* Simulador Proactivo de ROI */}
      <div className="mb-8">
        <ROISimulator />
      </div>

      {/* Números Mágicos */}
      <div className="mb-8">
        <MagicNumbers />
      </div>

      {/* Dashboard en Tiempo Real */}
      <div className="mb-8">
        <RealtimeDashboard />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Trinomio Digital</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <p className="text-muted-foreground">
                <strong>Instagram Shopping:</strong> Motor de descubrimiento activo
              </p>
              <p className="text-muted-foreground">
                <strong>WhatsApp Business:</strong> Canal de cierre principal
              </p>
              <p className="text-muted-foreground">
                <strong>Mercado Pago MCP:</strong> Capa transaccional operativa
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Compliance 2025</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <p className="text-muted-foreground">
                ✅ Transparencia de IA activa
              </p>
              <p className="text-muted-foreground">
                ✅ Hand-offs automáticos operativos
              </p>
              <p className="text-muted-foreground">
                ✅ Trazabilidad completa en Supabase
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}



