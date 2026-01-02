/**
 * Utilidad para combinar clases de Tailwind CSS
 * Usa clsx y tailwind-merge para manejar conflictos de clases
 */

import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}














