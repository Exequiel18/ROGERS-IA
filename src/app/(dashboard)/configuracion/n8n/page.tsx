import { N8NConfig } from '@/components/n8n/N8NConfig'
import { N8NIntegration } from '@/components/n8n/N8NIntegration'

export default function N8NConfigPage() {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Configuración de n8n</h1>
      <div className="space-y-6">
        <N8NIntegration />
        <div className="border-t pt-6">
          <h2 className="text-2xl font-semibold mb-4">Configuración Manual</h2>
          <N8NConfig />
        </div>
      </div>
    </div>
  )
}

