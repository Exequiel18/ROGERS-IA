import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-[#0a0a0a] via-[#121212] to-[#1a1a1a]">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section - Moderno 2027 */}
        <section className="relative container mx-auto px-4 py-20 md:py-32 overflow-hidden">
          {/* Background Effects */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
          </div>

          <div className="relative mx-auto max-w-5xl text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 mb-8 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span className="text-sm text-gray-300">Sistema Operativo - Genera Links de Pago en Segundos</span>
            </div>

            <h1 className="mb-6 text-5xl font-bold tracking-tight md:text-7xl lg:text-8xl bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent animate-fade-in">
              ROGERS IA
            </h1>
            
            <p className="mb-4 text-xl text-gray-300 md:text-2xl lg:text-3xl font-light">
              Operador Proactivo que genera{' '}
              <span className="font-semibold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Unidades de Valor
              </span>
              {' '}para tu empresa
            </p>
            
            <p className="mb-12 text-lg text-gray-400 md:text-xl max-w-2xl mx-auto">
              Ventas y turnos automatizados con IA. Genera links de pago en segundos. TTFV &lt; 3 minutos.
            </p>
            
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center items-center">
              <Button 
                size="lg" 
                className="text-lg h-14 px-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-500/50 transition-all duration-300 hover:scale-105" 
                asChild
              >
                <Link href="/register">Comenzar Ahora</Link>
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="text-lg h-14 px-8 border-2 border-gray-700 hover:border-gray-600 bg-[#121212]/50 backdrop-blur-sm transition-all duration-300 hover:scale-105" 
                asChild
              >
                <Link href="/dashboard/demo">Ver Demo</Link>
              </Button>
            </div>

            {/* Stats */}
            <div className="mt-16 grid grid-cols-3 gap-8 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-1">&lt; 3 min</div>
                <div className="text-sm text-gray-400">Time to First Value</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-1">100%</div>
                <div className="text-sm text-gray-400">Automático</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-1">ARS</div>
                <div className="text-sm text-gray-400">Mercado Pago</div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section - Glassmorphism 2027 */}
        <section className="container mx-auto px-4 py-20">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Unidades de Valor
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Todo lo que necesitás para generar ingresos de forma automática
            </p>
          </div>
          
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            <Card className="p-8 bg-gradient-to-br from-[#1a1a1a] to-[#121212] border-gray-800 hover:border-blue-500/50 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-blue-500/10">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 mb-6 flex items-center justify-center">
                <span className="text-2xl">💰</span>
              </div>
              <h3 className="mb-4 text-2xl font-bold text-white">Ventas Automáticas</h3>
              <p className="text-gray-400 leading-relaxed">
                Genera links de pago en segundos. Integración completa con Mercado Pago para recibir pagos en ARS.
              </p>
            </Card>

            <Card className="p-8 bg-gradient-to-br from-[#1a1a1a] to-[#121212] border-gray-800 hover:border-purple-500/50 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-purple-500/10">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 mb-6 flex items-center justify-center">
                <span className="text-2xl">📅</span>
              </div>
              <h3 className="mb-4 text-2xl font-bold text-white">Gestión de Turnos</h3>
              <p className="text-gray-400 leading-relaxed">
                Sistema inteligente con recordatorios automáticos y optimización de disponibilidad.
              </p>
            </Card>

            <Card className="p-8 bg-gradient-to-br from-[#1a1a1a] to-[#121212] border-gray-800 hover:border-green-500/50 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-green-500/10 md:col-span-2 lg:col-span-1">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500 to-green-600 mb-6 flex items-center justify-center">
                <span className="text-2xl">✅</span>
              </div>
              <h3 className="mb-4 text-2xl font-bold text-white">Compliance Argentina</h3>
              <p className="text-gray-400 leading-relaxed">
                Totalmente compatible con AFIP/ARCA (RG 4290/91) y Ley 25.326. Listo para facturar.
              </p>
            </Card>
          </div>
        </section>

        {/* TTFV Section - CTA Moderno */}
        <section className="container mx-auto px-4 py-20">
          <Card className="mx-auto max-w-4xl p-12 md:p-16 text-center bg-gradient-to-br from-[#1a1a1a] to-[#121212] border-gray-800 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full bg-blue-500/20 border border-blue-500/30">
                <span className="text-sm text-blue-400 font-semibold">VELOCIDAD</span>
              </div>
              <h2 className="mb-6 text-3xl md:text-4xl font-bold text-white">
                Time To First Value &lt; 3 minutos
              </h2>
              <p className="mb-8 text-lg md:text-xl text-gray-300 max-w-2xl mx-auto">
                Generá tu primer link de pago en menos de 3 minutos. Sin configuración compleja. Listo para facturar.
              </p>
              <Button 
                size="lg" 
                className="text-lg h-14 px-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-500/50 transition-all duration-300 hover:scale-105" 
                asChild
              >
                <Link href="/register">Empezar Ahora</Link>
              </Button>
            </div>
          </Card>
        </section>

        {/* Social Proof / Testimonials - Opcional */}
        <section className="container mx-auto px-4 py-20">
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div className="p-6 rounded-xl bg-[#1a1a1a] border border-gray-800">
                <div className="text-3xl mb-2">⚡</div>
                <div className="text-white font-semibold mb-1">Rápido</div>
                <div className="text-sm text-gray-400">Links en segundos</div>
              </div>
              <div className="p-6 rounded-xl bg-[#1a1a1a] border border-gray-800">
                <div className="text-3xl mb-2">🔒</div>
                <div className="text-white font-semibold mb-1">Seguro</div>
                <div className="text-sm text-gray-400">Mercado Pago</div>
              </div>
              <div className="p-6 rounded-xl bg-[#1a1a1a] border border-gray-800">
                <div className="text-3xl mb-2">🚀</div>
                <div className="text-white font-semibold mb-1">Listo</div>
                <div className="text-sm text-gray-400">Para usar ahora</div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
