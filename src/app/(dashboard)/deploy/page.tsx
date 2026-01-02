import { DeploymentExecutor } from '@/components/deploy/DeploymentExecutor'

export default function DeployPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Despliegue Completo</h1>
        <p className="text-muted-foreground mt-2">
          Los agentes ejecutarán todo lo planificado. Prioriza tareas sin APIs,
          deja integraciones para el final.
        </p>
      </div>

      <DeploymentExecutor />
    </div>
  )
}














