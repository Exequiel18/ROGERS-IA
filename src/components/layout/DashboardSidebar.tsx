'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils/cn'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: '📊' },
  { name: 'Antigravity Live', href: '/dashboard/antigravity', icon: '🚀' },
  { name: 'Focus Sprint', href: '/dashboard/focus', icon: '🔒' },
  { name: 'Estado del Sistema', href: '/dashboard/status', icon: '✅' },
  { name: 'Demo de Agentes', href: '/dashboard/demo', icon: '🤖' },
  { name: 'Constructor', href: '/dashboard/build', icon: '🔨' },
  { name: 'Despliegue', href: '/dashboard/deploy', icon: '🚀' },
  { name: 'Monitoreo', href: '/dashboard/monitoring', icon: '📈' },
  { name: 'Onboarding', href: '/dashboard/onboarding', icon: '🎯' },
  {
    name: 'Configuración Fiscal',
    href: '/dashboard/configuracion/fiscal',
    icon: '📋',
  },
  {
    name: 'Configuración n8n',
    href: '/dashboard/configuracion/n8n',
    icon: '⚙️',
  },
]

export function DashboardSidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden w-64 border-r bg-background md:block">
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center border-b px-6">
          <Link href="/dashboard" className="text-lg font-bold">
            ROGERS IA
          </Link>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <span>{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}

