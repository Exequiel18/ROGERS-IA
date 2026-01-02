import { FocusSprint } from '@/components/focus/FocusSprint'

export default function FocusPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Muro de Hierro - Focus Sprint</h1>
        <p className="text-muted-foreground mt-2">
          Protocolo basado en ciencia UC Berkeley. 50 minutos de enfoque + 10 de descanso.
          Recupera el 26% de productividad perdida por la presencia del teléfono.
        </p>
      </div>

      <div className="max-w-md mx-auto">
        <FocusSprint
          onSprintComplete={() => {
            console.log('Sprint completado')
          }}
        />
      </div>
    </div>
  )
}








