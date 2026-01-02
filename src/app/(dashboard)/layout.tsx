import { Header } from '@/components/layout/Header'
import { DashboardSidebar } from '@/components/layout/DashboardSidebar'
import { LimitedModeBanner } from '@/components/system/LimitedModeBanner'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen">
      <DashboardSidebar />
      <div className="flex flex-1 flex-col">
        <Header />
        <div className="container mx-auto px-4 py-4">
          <LimitedModeBanner />
        </div>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  )
}







