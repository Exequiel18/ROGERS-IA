'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface ActivityItem {
  id: string
  type: 'message' | 'log' | 'validation' | 'sync'
  agent: string
  action: string
  content: string
  timestamp: string
  metadata?: Record<string, unknown>
}

interface AgentStatus {
  id: string
  name: string
  status: 'active' | 'idle'
  lastActivity: string | null
}

interface ActivityData {
  activity: ActivityItem[]
  stats: {
    total: number
    byAgent: Record<string, { messages: number; lastActivity: string | null }>
    lastUpdate: string
  }
  agents: AgentStatus[]
}

export function AntigravityLiveTracker() {
  const [data, setData] = useState<ActivityData | null>(null)
  const [loading, setLoading] = useState(true)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null)

  const fetchActivity = async () => {
    try {
      const params = new URLSearchParams()
      if (selectedAgent) params.append('agent', selectedAgent)
      params.append('limit', '50')

      const response = await fetch(`/api/antigravity/activity?${params.toString()}`)
      if (response.ok) {
        const result = await response.json()
        setData(result)
      }
    } catch (error) {
      console.error('Error obteniendo actividad:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchActivity()

    if (autoRefresh) {
      const interval = setInterval(fetchActivity, 3000) // Actualizar cada 3 segundos
      return () => clearInterval(interval)
    }
  }, [selectedAgent, autoRefresh])

  const getAgentColor = (agentId: string) => {
    switch (agentId) {
      case 'wizard_fiscal':
        return 'text-blue-400'
      case 'vigilante_ux':
        return 'text-green-400'
      case 'guardian_arquitectura':
        return 'text-purple-400'
      case 'antigravity':
        return 'text-yellow-400'
      default:
        return 'text-gray-400'
    }
  }

  const getAgentIcon = (agentId: string) => {
    switch (agentId) {
      case 'wizard_fiscal':
        return '🧙'
      case 'vigilante_ux':
        return '👁️'
      case 'guardian_arquitectura':
        return '🛡️'
      case 'antigravity':
        return '🚀'
      default:
        return '🤖'
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const seconds = Math.floor(diff / 1000)
    const minutes = Math.floor(seconds / 60)

    if (seconds < 60) {
      return `hace ${seconds}s`
    } else if (minutes < 60) {
      return `hace ${minutes}m`
    } else {
      return date.toLocaleTimeString('es-AR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    }
  }

  if (loading && !data) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="text-muted-foreground">Cargando actividad de Antigravity...</div>
        </CardContent>
      </Card>
    )
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="text-red-600">Error cargando actividad</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Controles */}
      <Card className="bg-[#1a1a1a] border-gray-800">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center gap-2">
              <span>🚀</span>
              <span>Seguimiento en Vivo - Antigravity</span>
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={autoRefresh ? 'bg-green-500/20' : ''}
              >
                {autoRefresh ? '⏸️ Pausar' : '▶️ Reanudar'}
              </Button>
              <Button variant="outline" size="sm" onClick={fetchActivity}>
                🔄 Actualizar
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filtros de Agentes */}
          <div className="flex flex-wrap gap-2 mb-4">
            <Button
              variant={selectedAgent === null ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedAgent(null)}
            >
              Todos
            </Button>
            {data.agents.map((agent) => (
              <Button
                key={agent.id}
                variant={selectedAgent === agent.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedAgent(agent.id)}
                className={getAgentColor(agent.id)}
              >
                {getAgentIcon(agent.id)} {agent.name}
              </Button>
            ))}
          </div>

          {/* Estadísticas */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {data.agents.map((agent) => (
              <div
                key={agent.id}
                className="p-3 bg-gray-800 rounded-lg border border-gray-700"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className={getAgentColor(agent.id)}>
                    {getAgentIcon(agent.id)}
                  </span>
                  <span className="text-sm font-semibold text-white">
                    {agent.name}
                  </span>
                </div>
                <div className="text-xs text-gray-400">
                  {agent.status === 'active' ? (
                    <span className="text-green-400">● Activo</span>
                  ) : (
                    <span className="text-gray-500">○ Inactivo</span>
                  )}
                </div>
                {agent.lastActivity && (
                  <div className="text-xs text-gray-500 mt-1">
                    {formatTimestamp(agent.lastActivity)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actividad Reciente */}
      <Card className="bg-[#1a1a1a] border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">
            Actividad Reciente ({data.stats.total})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.activity.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              No hay actividad reciente de Antigravity
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {data.activity.map((item) => (
                <div
                  key={item.id}
                  className="p-4 bg-gray-800 rounded-lg border border-gray-700 hover:border-gray-600 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={getAgentColor(item.agent)}>
                        {getAgentIcon(item.agent)}
                      </span>
                      <span className={`font-semibold ${getAgentColor(item.agent)}`}>
                        {item.agent === 'wizard_fiscal'
                          ? 'Wizard Fiscal'
                          : item.agent === 'vigilante_ux'
                            ? 'Vigilante UX'
                            : item.agent === 'guardian_arquitectura'
                              ? 'Guardián Arquitectura'
                              : 'Antigravity'}
                      </span>
                      <span className="text-xs text-gray-500 bg-gray-700 px-2 py-1 rounded">
                        {item.action}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">
                      {formatTimestamp(item.timestamp)}
                    </span>
                  </div>
                  <div className="text-sm text-gray-300 whitespace-pre-wrap">
                    {item.content}
                  </div>
                  {item.metadata && Object.keys(item.metadata).length > 0 && (
                    <details className="mt-2">
                      <summary className="text-xs text-gray-500 cursor-pointer">
                        Ver detalles
                      </summary>
                      <pre className="mt-2 text-xs bg-gray-900 p-2 rounded overflow-x-auto">
                        {JSON.stringify(item.metadata, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}


