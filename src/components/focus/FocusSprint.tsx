'use client'

/**
 * Muro de Hierro - Focus Sprint
 * Protocolo basado en ciencia UC Berkeley
 * 50 minutos de enfoque + 10 de descanso
 */

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface FocusSprintProps {
  onSprintComplete?: () => void
}

export function FocusSprint({ onSprintComplete }: FocusSprintProps) {
  const [isActive, setIsActive] = useState(false)
  const [timeLeft, setTimeLeft] = useState(50 * 60) // 50 minutos en segundos
  const [phoneConfirmed, setPhoneConfirmed] = useState(false)
  const [isBreak, setIsBreak] = useState(false)

  // Protección "Muro de Hierro": prevenir salida durante Focus Sprint activo
  useEffect(() => {
    if (!isActive || isBreak) return

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // Mensaje persuasivo sobre la mera presencia del teléfono
      e.preventDefault()
      e.returnValue = '⚠️ Muro de Hierro: La mera presencia del teléfono reduce tu potencia cerebral en 26%. ¿Estás seguro de que querés salir antes de completar el Focus Sprint?'
      return e.returnValue
    }

    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [isActive, isBreak])

  // Temporizador del sprint
  useEffect(() => {
    if (!isActive || !phoneConfirmed) return

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Sprint completado
          if (!isBreak) {
            // Iniciar descanso de 10 minutos
            setIsBreak(true)
            setTimeLeft(10 * 60)
            return 10 * 60
          } else {
            // Descanso completado
            setIsActive(false)
            setIsBreak(false)
            setPhoneConfirmed(false)
            onSprintComplete?.()
            return 50 * 60
          }
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [isActive, phoneConfirmed, isBreak, onSprintComplete])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const startSprint = () => {
    if (!phoneConfirmed) {
      alert('⚠️ Muro de Hierro: Debes confirmar que dejaste el teléfono en otra habitación para recuperar el 26% de productividad.')
      return
    }
    setIsActive(true)
  }

  if (!phoneConfirmed && !isActive) {
    return (
      <Card className="border-2 border-yellow-500">
        <CardHeader>
          <CardTitle>🔒 Muro de Hierro - Focus Sprint</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
            <p className="text-sm font-semibold mb-2">
              Confirmación Requerida (Ciencia UC Berkeley)
            </p>
            <p className="text-xs text-muted-foreground">
              La mera presencia del teléfono reduce la capacidad cognitiva en 26%.
              Para recuperar esa productividad, confirma que dejaste tu teléfono en otra habitación.
            </p>
          </div>
          <Button
            onClick={() => setPhoneConfirmed(true)}
            className="w-full min-h-[48px] text-base"
            size="lg"
          >
            ✅ Confirmo: Teléfono en otra habitación
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={isBreak ? 'border-2 border-green-500' : 'border-2 border-blue-500'}>
      <CardHeader>
        <CardTitle>
          {isBreak ? '☕ Descanso' : '🎯 Focus Sprint Activo'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <div className="text-5xl font-bold mb-2">
            {formatTime(timeLeft)}
          </div>
          <p className="text-sm text-muted-foreground">
            {isBreak
              ? 'Tómate 10 minutos de descanso'
              : '50 minutos de enfoque profundo'}
          </p>
        </div>

        {!isActive && phoneConfirmed && (
          <Button
            onClick={startSprint}
            className="w-full min-h-[48px] text-base"
            size="lg"
          >
            ▶️ Iniciar Sprint
          </Button>
        )}

        {isActive && !isBreak && (
          <div className="space-y-3">
            <div className="bg-yellow-900/30 border border-yellow-700/50 rounded-lg p-3">
              <p className="text-xs text-yellow-200 text-center">
                🛡️ Muro de Hierro Activo: La mera presencia del teléfono reduce tu potencia cerebral en 26%. 
                Mantené el enfoque hasta completar los 50 minutos.
              </p>
            </div>
            <Button
              onClick={() => {
                const confirmar = window.confirm(
                  '⚠️ Muro de Hierro: ¿Estás seguro de que querés pausar el sprint? La ciencia muestra que la mera presencia del teléfono reduce tu potencia cerebral en 26%.'
                )
                if (confirmar) {
                  setIsActive(false)
                  setTimeLeft(50 * 60)
                  setIsBreak(false)
                }
              }}
              variant="destructive"
              className="w-full min-h-[48px] text-base"
              size="lg"
            >
              ⏸️ Pausar Sprint
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

