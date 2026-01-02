import { SystemStatus } from '@/components/system/SystemStatus'

export default function StatusPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Estado del Sistema</h1>
        <p className="text-muted-foreground mt-2">
          Monitoreo en tiempo real del estado funcional de ROGERS IA
        </p>
      </div>

      <SystemStatus />
    </div>
  )
}














