import { ConstructionMonitor } from '@/components/monitoring/ConstructionMonitor'
import { BMADReport } from '@/components/monitoring/BMADReport'

export default function MonitoringPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Monitoreo de Construcción</h1>
        <p className="text-muted-foreground mt-2">
          Dashboard para monitorear la ejecución de agentes y validar cumplimiento BMAD
        </p>
      </div>

      <div className="space-y-8">
        <ConstructionMonitor />
        
        <div>
          <h2 className="text-2xl font-bold mb-4">Reporte BMAD</h2>
          <BMADReport />
        </div>
      </div>
    </div>
  )
}

