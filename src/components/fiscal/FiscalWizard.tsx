'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface FiscalWizardStep {
  id: string
  titulo: string
  descripcion: string
  campos: Array<{
    name: string
    label: string
    type: 'text' | 'select' | 'number'
    options?: string[]
    placeholder?: string
  }>
}

const PASOS_WIZARD: FiscalWizardStep[] = [
  {
    id: 'tipo-factura',
    titulo: 'Tipo de Factura',
    descripcion: 'Selecciona el tipo de comprobante que necesitas emitir',
    campos: [
      {
        name: 'tipoComprobante',
        label: 'Tipo de Comprobante',
        type: 'select',
        options: ['Factura A', 'Factura B', 'Factura E', 'Nota de Crédito', 'Nota de Débito'],
      },
    ],
  },
  {
    id: 'datos-cliente',
    titulo: 'Datos del Cliente',
    descripcion: 'Ingresa la información fiscal del cliente',
    campos: [
      {
        name: 'cuit',
        label: 'CUIT/CUIL',
        type: 'text',
        placeholder: 'XX-XXXXXXXX-X',
      },
      {
        name: 'razonSocial',
        label: 'Razón Social',
        type: 'text',
        placeholder: 'Nombre completo o razón social',
      },
      {
        name: 'condicionIVA',
        label: 'Condición IVA',
        type: 'select',
        options: [
          'Responsable Inscripto',
          'Monotributista',
          'Exento',
          'Consumidor Final',
          'No Responsable',
        ],
      },
    ],
  },
  {
    id: 'items',
    titulo: 'Items de Facturación',
    descripcion: 'Agrega los productos o servicios a facturar',
    campos: [
      {
        name: 'descripcion',
        label: 'Descripción',
        type: 'text',
        placeholder: 'Descripción del item',
      },
      {
        name: 'cantidad',
        label: 'Cantidad',
        type: 'number',
        placeholder: '1',
      },
      {
        name: 'precioUnitario',
        label: 'Precio Unitario',
        type: 'number',
        placeholder: '0.00',
      },
    ],
  },
  {
    id: 'validacion',
    titulo: 'Validación AFIP',
    descripcion: 'Validando datos y generando comprobante...',
    campos: [],
  },
]

export function FiscalWizard() {
  const [pasoActual, setPasoActual] = useState(0)
  const [formData, setFormData] = useState<Record<string, any>>({})
  const [validando, setValidando] = useState(false)

  const paso = PASOS_WIZARD[pasoActual]
  const esUltimoPaso = pasoActual === PASOS_WIZARD.length - 1

  const handleNext = async () => {
    if (esUltimoPaso) {
      await handleFinalizar()
    } else {
      setPasoActual(pasoActual + 1)
    }
  }

  const handleBack = () => {
    if (pasoActual > 0) {
      setPasoActual(pasoActual - 1)
    }
  }

  const handleFinalizar = async () => {
    setValidando(true)
    try {
      // Llamar a API MCP para generar comprobante
      const response = await fetch('/api/fiscal/generar-comprobante', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const result = await response.json()
      if (result.success) {
        // Mostrar éxito
        alert('✅ Comprobante generado exitosamente')
      }
    } catch (error) {
      console.error('Error generando comprobante:', error)
      alert('❌ Error al generar comprobante')
    } finally {
      setValidando(false)
    }
  }

  const handleFieldChange = (name: string, value: any) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  return (
    <Card className="bg-[#121212] border-gray-800 max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-white text-xl">
              🧾 Wizard Fiscal - Cumplimiento ARCA/AFIP
            </CardTitle>
            <p className="text-gray-400 text-sm mt-2">
              Paso {pasoActual + 1} de {PASOS_WIZARD.length}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-400">TTFV objetivo</div>
            <div className="text-green-400 font-semibold">&lt; 3 min</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="w-full bg-gray-800 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all duration-300"
              style={{
                width: `${((pasoActual + 1) / PASOS_WIZARD.length) * 100}%`,
              }}
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Título y Descripción del Paso */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-2">{paso.titulo}</h3>
          <p className="text-gray-400 text-sm">{paso.descripcion}</p>
        </div>

        {/* Campos del Paso */}
        {paso.id === 'validacion' ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4" />
            <p className="text-gray-300">Validando datos con AFIP...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {paso.campos.map((campo) => (
              <div key={campo.name}>
                <Label htmlFor={campo.name} className="text-gray-300 mb-2 block">
                  {campo.label}
                </Label>
                {campo.type === 'select' ? (
                  <select
                    id={campo.name}
                    className="w-full bg-[#1a1a1a] border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                    value={formData[campo.name] || ''}
                    onChange={(e) => handleFieldChange(campo.name, e.target.value)}
                  >
                    <option value="">Seleccionar...</option>
                    {campo.options?.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    id={campo.name}
                    type={campo.type}
                    placeholder={campo.placeholder}
                    className="bg-[#1a1a1a] border-gray-700 text-white h-12"
                    value={formData[campo.name] || ''}
                    onChange={(e) =>
                      handleFieldChange(
                        campo.name,
                        campo.type === 'number' ? Number(e.target.value) : e.target.value
                      )
                    }
                  />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Botones de Navegación (56dp mínimo según regla #11) */}
        <div className="flex justify-between pt-4 border-t border-gray-800">
          <Button
            onClick={handleBack}
            variant="outline"
            disabled={pasoActual === 0}
            className="border-gray-700 text-gray-300 hover:bg-[#1a1a1a] h-14 px-6"
          >
            Atrás
          </Button>

          <Button
            onClick={handleNext}
            disabled={validando}
            className="bg-green-600 hover:bg-green-700 text-white h-14 px-6 font-semibold"
          >
            {validando
              ? 'Validando...'
              : esUltimoPaso
              ? 'Generar Comprobante'
              : 'Siguiente'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}








