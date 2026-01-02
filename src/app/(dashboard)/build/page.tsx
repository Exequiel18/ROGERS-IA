import { AutoBuilder } from '@/components/build/AutoBuilder'

export default function BuildPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Constructor Autónomo</h1>
        <p className="text-muted-foreground mt-2">
          Los agentes construirán ROGERS IA de principio a fin de forma autónoma
        </p>
      </div>

      <AutoBuilder />
    </div>
  )
}














