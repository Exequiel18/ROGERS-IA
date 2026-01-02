'use client'

import * as React from 'react'
import { cn } from '@/lib/utils/cn'

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  loading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', loading, children, disabled, ...props }, ref) => {
    const isDisabled = disabled || loading
    
    return (
      <button
        className={cn(
          'inline-flex items-center justify-center rounded-md text-sm font-medium',
          'transition-all duration-200 ease-in-out',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          'disabled:pointer-events-none disabled:opacity-50',
          'active:scale-[0.98]', // Micro-interacción: feedback táctil
          {
            'bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/95': variant === 'default',
            'bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/95': variant === 'destructive',
            'border border-input bg-background hover:bg-accent hover:text-accent-foreground active:bg-accent/90': variant === 'outline',
            'bg-secondary text-secondary-foreground hover:bg-secondary/80 active:bg-secondary/70': variant === 'secondary',
            'hover:bg-accent hover:text-accent-foreground active:bg-accent/90': variant === 'ghost',
            'text-primary underline-offset-4 hover:underline': variant === 'link',
          },
          {
            // Accesibilidad: Botones críticos mínimo 48x48dp (12x12 en Tailwind)
            'h-12 px-4 py-2 min-w-[48px]': size === 'default', // 48dp mínimo
            'h-10 rounded-md px-3 min-w-[48px]': size === 'sm', // 40dp pero con min-width
            'h-14 rounded-md px-8 min-w-[64px] text-base font-semibold': size === 'lg', // 56dp para botones críticos
            'h-12 w-12': size === 'icon', // 48dp para iconos
          },
          className
        )}
        ref={ref}
        disabled={isDisabled}
        {...props}
      >
        {loading ? (
          <>
            <svg
              className="mr-2 h-4 w-4 animate-spin"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            {children}
          </>
        ) : (
          children
        )}
      </button>
    )
  }
)
Button.displayName = 'Button'

export { Button }







