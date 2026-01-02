'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface ComisionMercadoPago {
  metodo: string
  comision: number
  comisionFija: number
  descripcion: string
}

const COMISIONES_MP: ComisionMercadoPago[] = [
  {
    metodo: 'QR',
    comision: 2.99,
    comisionFija: 0,
    descripcion: 'Pago con QR (más económico)',
  },
  {
    metodo: 'Link de Pago',
    comision: 3.49,
    comisionFija: 0,
    descripcion: 'Link de pago estándar',
  },
  {
    metodo: 'Checkout Pro',
    comision: 4.99,
    comisionFija: 0,
    descripcion: 'Checkout completo con tarjetas',
  },
  {
    metodo: 'Cuotas sin interés',
    comision: 5.49,
    comisionFija: 0,
    descripcion: 'Cuotas sin interés (comisión mayor)',
  },
]

export function ROISimulator() {
  const [montoVenta, setMontoVenta] = useState<number>(10000)
  const [metodoSeleccionado, setMetodoSeleccionado] = useState<string>('QR')
  const [mostrarDetalle, setMostrarDetalle] = useState(false)

  const comision = COMISIONES_MP.find((c) => c.metodo === metodoSeleccionado) || COMISIONES_MP[0]

  const calcularComision = (monto: number): number => {
    return (monto * comision.comision) / 100 + comision.comisionFija
  }

  const calcularNeto = (monto: number): number => {
    return monto - calcularComision(monto)
  }

  const comisionCalculada = calcularComision(montoVenta)
  const netoRecibido = calcularNeto(montoVenta)

  const encontrarMejorMetodo = (): ComisionMercadoPago => {
    return COMISIONES_MP.reduce((mejor, actual) => {
      const comisionActual = calcularComision(montoVenta)
      const comisionMejor = (montoVenta * mejor.comision) / 100 + mejor.comisionFija
      return comisionActual < comisionMejor ? actual : mejor
    })
  }

  const mejorMetodo = encontrarMejorMetodo()

  return (
    <Card className="bg-[#121212] border-gray-800">
      <CardHeader>
        <CardTitle className="text-white text-xl">
          💰 Simulador Proactivo de ROI - Mercado Pago
        </CardTitle>
        <p className="text-gray-400 text-sm mt-2">
          Calcula el método de cobro que maximiza tu margen en tiempo real
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Input de Monto */}
        <div>
          <Label htmlFor="monto" className="text-gray-300 mb-2 block">
            Monto de la Venta (ARS)
          </Label>
          <Input
            id="monto"
            type="number"
            value={montoVenta}
            onChange={(e) => setMontoVenta(Number(e.target.value))}
            className="bg-[#1a1a1a] border-gray-700 text-white h-12 text-lg"
            placeholder="10000"
          />
        </div>

        {/* Selección de Método */}
        <div>
          <Label className="text-gray-300 mb-2 block">Método de Pago</Label>
          <div className="grid grid-cols-2 gap-3">
            {COMISIONES_MP.map((metodo) => (
              <button
                key={metodo.metodo}
                onClick={() => setMetodoSeleccionado(metodo.metodo)}
                className={`p-4 rounded-lg border-2 transition-all text-left ${
                  metodoSeleccionado === metodo.metodo
                    ? 'border-green-500 bg-green-500/10'
                    : 'border-gray-700 bg-[#1a1a1a] hover:border-gray-600'
                }`}
              >
                <div className="font-semibold text-white mb-1">{metodo.metodo}</div>
                <div className="text-sm text-gray-400">{metodo.descripcion}</div>
                <div className="text-xs text-gray-500 mt-1">
                  Comisión: {metodo.comision}%
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Resultado Principal */}
        <div className="bg-[#1a1a1a] rounded-lg p-6 space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="text-sm text-gray-400 mb-1">Monto Bruto</div>
              <div className="text-2xl font-bold text-white">
                ${montoVenta.toLocaleString('es-AR')}
              </div>
            </div>

            <div>
              <div className="text-sm text-gray-400 mb-1">Comisión MP</div>
              <div className="text-2xl font-bold text-red-400">
                -${comisionCalculada.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-xs text-gray-500">
                ({comision.comision}%)
              </div>
            </div>

            <div>
              <div className="text-sm text-gray-400 mb-1">Neto Recibido</div>
              <div className="text-2xl font-bold text-green-400">
                ${netoRecibido.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>

          {/* Recomendación Proactiva */}
          {mejorMetodo.metodo !== metodoSeleccionado && (
            <div className="bg-blue-500/20 border border-blue-500/50 rounded-lg p-4 mt-4">
              <div className="flex items-start">
                <span className="text-2xl mr-3">💡</span>
                <div className="flex-1">
                  <div className="font-semibold text-blue-400 mb-1">
                    Recomendación del Operador
                  </div>
                  <div className="text-sm text-gray-300">
                    Usando <strong>{mejorMetodo.metodo}</strong> ahorrarías{' '}
                    <strong className="text-green-400">
                      $
                      {(
                        comisionCalculada -
                        calcularComision(montoVenta)
                      ).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </strong>{' '}
                    en comisiones
                  </div>
                  <Button
                    onClick={() => setMetodoSeleccionado(mejorMetodo.metodo)}
                    className="mt-3 bg-blue-600 hover:bg-blue-700 text-white h-12"
                    size="sm"
                  >
                    Cambiar a {mejorMetodo.metodo}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Botón Detalle */}
        <Button
          onClick={() => setMostrarDetalle(!mostrarDetalle)}
          variant="outline"
          className="w-full border-gray-700 text-gray-300 hover:bg-[#1a1a1a] h-14"
        >
          {mostrarDetalle ? 'Ocultar' : 'Mostrar'} Detalle de Comisiones
        </Button>

        {/* Detalle Expandible */}
        {mostrarDetalle && (
          <div className="bg-[#1a1a1a] rounded-lg p-4 space-y-3">
            <div className="font-semibold text-white mb-3">Comparación de Métodos</div>
            {COMISIONES_MP.map((metodo) => {
              const comisionMeto = (montoVenta * metodo.comision) / 100
              const netoMeto = montoVenta - comisionMeto
              const esSeleccionado = metodoSeleccionado === metodo.metodo

              return (
                <div
                  key={metodo.metodo}
                  className={`p-3 rounded border ${
                    esSeleccionado
                      ? 'border-green-500 bg-green-500/10'
                      : 'border-gray-700 bg-[#121212]'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-semibold text-white">{metodo.metodo}</div>
                      <div className="text-xs text-gray-400">{metodo.descripcion}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-400">Neto recibido</div>
                      <div className="text-lg font-bold text-green-400">
                        ${netoMeto.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}








