/**
 * Tipos TypeScript globales para ROGERS IA
 */

// Tipos de usuario
export interface User {
  id: string
  email: string
  nombre?: string
  apellido?: string
  cuit?: string
  createdAt: Date
  updatedAt: Date
}

// Unidades de Valor - Ventas
export interface Venta {
  id: string
  userId: string
  monto: number
  moneda: 'ARS'
  estado: 'pendiente' | 'completada' | 'cancelada'
  metodoPago?: string
  createdAt: Date
  updatedAt: Date
}

// Unidades de Valor - Turnos
export interface Turno {
  id: string
  userId: string
  fecha: Date
  hora: string
  duracion: number // en minutos
  estado: 'disponible' | 'reservado' | 'completado' | 'cancelado'
  cliente?: string
  notas?: string
  createdAt: Date
  updatedAt: Date
}

// Respuestas de API
export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}

// Estados de carga
export type LoadingState = 'idle' | 'loading' | 'success' | 'error'














