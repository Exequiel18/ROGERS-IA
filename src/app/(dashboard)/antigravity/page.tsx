import { AntigravityLiveTracker } from '@/components/antigravity/AntigravityLiveTracker'

export default function AntigravityPage() {
  return (
    <div className="container mx-auto px-4 py-8 bg-[#121212] min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">
          Seguimiento en Vivo - Antigravity
        </h1>
        <p className="text-gray-400 mt-2">
          Monitoreo en tiempo real de cómo trabajan Antigravity y sus agentes
        </p>
      </div>

      <AntigravityLiveTracker />
    </div>
  )
}


