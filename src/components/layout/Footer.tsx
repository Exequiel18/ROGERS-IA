import Link from 'next/link'
import { ROUTES, DATA_PROTECTION } from '@/lib/utils/constants'

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold">ROGERS IA</h3>
            <p className="text-sm text-muted-foreground">
              Operador Proactivo para empresas en Argentina.
              Genera Unidades de Valor con IA.
            </p>
          </div>

          {/* Producto */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Producto</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href={ROUTES.VENTAS}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  Ventas
                </Link>
              </li>
              <li>
                <Link
                  href={ROUTES.TURNOS}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  Turnos
                </Link>
              </li>
              <li>
                <Link
                  href="#features"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  Características
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/privacidad"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  Política de Privacidad
                </Link>
              </li>
              <li>
                <Link
                  href="/terminos"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  Términos de Uso
                </Link>
              </li>
              <li>
                <span className="text-muted-foreground">
                  {DATA_PROTECTION.LAW}
                </span>
              </li>
            </ul>
          </div>

          {/* Contacto */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Contacto</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>support@rogersia.com</li>
              <li>Argentina</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>
            © {currentYear} ROGERS IA. Todos los derechos reservados.
          </p>
          <p className="mt-2">
            Cumplimiento: AFIP/ARCA (RG 4290/91) | {DATA_PROTECTION.LAW}
          </p>
        </div>
      </div>
    </footer>
  )
}














