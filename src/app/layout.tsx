import type { Metadata } from 'next'
import { Lato, Poppins } from 'next/font/google'
import './globals.css'

// Tipografía Pro: Lato para cuerpo, Poppins para títulos
// Fallback: SF Pro (iOS) / Roboto (Android) via system fonts
const lato = Lato({ 
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-sans',
  display: 'swap',
})

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-heading',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'ROGERS IA - Genera Links de Pago en Segundos | Operador Proactivo',
  description: 'Sistema automático para generar links de pago con Mercado Pago. Ventas y turnos automatizados con IA. Time to First Value < 3 minutos. Listo para facturar en Argentina.',
  keywords: ['generar link de pago', 'Mercado Pago', 'pagos automáticos', 'ventas', 'IA', 'automatización', 'Argentina', 'facturación'],
  openGraph: {
    title: 'ROGERS IA - Genera Links de Pago en Segundos',
    description: 'Sistema automático para generar links de pago. Listo para facturar.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ROGERS IA - Genera Links de Pago en Segundos',
    description: 'Sistema automático para generar links de pago. Listo para facturar.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" className={`${lato.variable} ${poppins.variable}`}>
      <body className="min-h-screen antialiased font-sans">
        {children}
      </body>
    </html>
  )
}













