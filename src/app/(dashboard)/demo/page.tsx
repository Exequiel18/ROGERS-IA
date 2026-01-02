import { DemoAgentes } from '@/components/demo/DemoAgentes'

export default function DemoPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Demo en Tiempo Real</h1>
        <p className="text-muted-foreground mt-2">
          Prueba los agentes en acción y ve cómo generan resultados tangibles
        </p>
      </div>

      <DemoAgentes />
    </div>
  )
}














