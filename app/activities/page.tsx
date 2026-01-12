'use client'

import { useState, useEffect } from 'react'
import { Activity, Filter, Search, Download, AlertTriangle, Info, CheckCircle, XCircle } from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import { Card, StatsCard } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'

interface ActivityLog {
  id: string
  type: 'info' | 'warning' | 'error' | 'success'
  action: string
  description: string
  user: string
  tenant?: string
  ip_address: string
  user_agent: string
  timestamp: string
}

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('')
  const [filterUser, setFilterUser] = useState('')

  useEffect(() => {
    loadActivities()
  }, [])

  const loadActivities = async () => {
    try {
      setLoading(true)
      // Simulando dados
      await new Promise(resolve => setTimeout(resolve, 1000))
      setActivities([
        {
          id: '1',
          type: 'success',
          action: 'LOGIN',
          description: 'Login realizado com sucesso',
          user: 'admin@webcarros.app.br',
          ip_address: '192.168.1.100',
          user_agent: 'Mozilla/5.0 (Chrome)',
          timestamp: '2024-01-13 14:30:00'
        },
        {
          id: '2',
          type: 'info',
          action: 'TENANT_CREATED',
          description: 'Novo tenant criado: Auto Motors',
          user: 'admin@webcarros.app.br',
          tenant: 'Auto Motors',
          ip_address: '192.168.1.100',
          user_agent: 'Mozilla/5.0 (Chrome)',
          timestamp: '2024-01-13 14:25:00'
        },
        {
          id: '3',
          type: 'warning',
          action: 'LOGIN_FAILED',
          description: 'Tentativa de login com credenciais inválidas',
          user: 'unknown@test.com',
          ip_address: '10.0.0.1',
          user_agent: 'Mozilla/5.0 (Firefox)',
          timestamp: '2024-01-13 14:20:00'
        },
        {
          id: '4',
          type: 'error',
          action: 'SYSTEM_ERROR',
          description: 'Erro na conexão com o banco de dados',
          user: 'system',
          ip_address: 'localhost',
          user_agent: 'Internal',
          timestamp: '2024-01-13 14:15:00'
        },
        {
          id: '5',
          type: 'info',
          action: 'USER_UPDATED',
          description: 'Perfil de usuário atualizado',
          user: 'joao@concessionaria.com',
          tenant: 'Concessionária ABC',
          ip_address: '192.168.1.50',
          user_agent: 'Mozilla/5.0 (Safari)',
          timestamp: '2024-01-13 14:10:00'
        }
      ])
    } catch (error) {
      console.error('Erro ao carregar atividades:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredActivities = activities.filter(activity => {
    const matchesSearch = activity.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         activity.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         activity.action.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = !filterType || activity.type === filterType
    const matchesUser = !filterUser || activity.user.includes(filterUser)

    return matchesSearch && matchesType && matchesUser
  })

  const stats = {
    total: activities.length,
    success: activities.filter(a => a.type === 'success').length,
    warnings: activities.filter(a => a.type === 'warning').length,
    errors: activities.filter(a => a.type === 'error').length
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'warning': return <AlertTriangle className="h-5 w-5 text-yellow-500" />
      case 'error': return <XCircle className="h-5 w-5 text-red-500" />
      case 'info': return <Info className="h-5 w-5 text-blue-500" />
      default: return <Activity className="h-5 w-5 text-gray-500" />
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'success': return 'bg-green-100 text-green-800'
      case 'warning': return 'bg-yellow-100 text-yellow-800'
      case 'error': return 'bg-red-100 text-red-800'
      case 'info': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeText = (type: string) => {
    switch (type) {
      case 'success': return 'Sucesso'
      case 'warning': return 'Aviso'
      case 'error': return 'Erro'
      case 'info': return 'Info'
      default: return type
    }
  }

  return (
    <AdminLayout title="Log de Atividades">
      <div className="p-6">
        {/* Activity Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total de Atividades"
            value={stats.total}
            icon={<Activity className="h-8 w-8" />}
          />
          <StatsCard
            title="Sucessos"
            value={stats.success}
            changeType="increase"
            icon={<CheckCircle className="h-8 w-8" />}
          />
          <StatsCard
            title="Avisos"
            value={stats.warnings}
            changeType="neutral"
            icon={<AlertTriangle className="h-8 w-8" />}
          />
          <StatsCard
            title="Erros"
            value={stats.errors}
            changeType="decrease"
            icon={<XCircle className="h-8 w-8" />}
          />
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <div className="flex flex-col space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Log de Atividades</h2>
                <p className="text-sm text-gray-500">Monitore todas as ações do sistema em tempo real</p>
              </div>
              <div className="flex space-x-3">
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Download className="h-4 w-4" />}
                >
                  Exportar Logs
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Filter className="h-4 w-4" />}
                >
                  Filtros Avançados
                </Button>
              </div>
            </div>

            {/* Search and Filters */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <Input
                  placeholder="Buscar atividades..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  leftIcon={<Search className="h-4 w-4" />}
                />
              </div>
              <div>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="">Todos os tipos</option>
                  <option value="success">Sucesso</option>
                  <option value="info">Informação</option>
                  <option value="warning">Aviso</option>
                  <option value="error">Erro</option>
                </select>
              </div>
              <div>
                <Input
                  placeholder="Filtrar por usuário..."
                  value={filterUser}
                  onChange={(e) => setFilterUser(e.target.value)}
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Activities List */}
        <Card>
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-sm text-gray-500">Carregando atividades...</p>
            </div>
          ) : filteredActivities.length === 0 ? (
            <div className="text-center py-12">
              <Activity className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma atividade encontrada</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || filterType || filterUser ? 'Tente alterar os filtros de busca.' : 'Nenhuma atividade registrada ainda.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredActivities.map((activity) => (
                <div key={activity.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start space-x-4">
                    {/* Icon */}
                    <div className="flex-shrink-0 pt-1">
                      {getTypeIcon(activity.type)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(activity.type)}`}>
                            {getTypeText(activity.type)}
                          </span>
                          <span className="text-sm font-medium text-gray-900">{activity.action}</span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {new Date(activity.timestamp).toLocaleString('pt-BR')}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-gray-700">{activity.description}</p>

                      <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                        <span>Usuário: {activity.user}</span>
                        {activity.tenant && <span>Tenant: {activity.tenant}</span>}
                        <span>IP: {activity.ip_address}</span>
                      </div>

                      {/* User Agent (expandible) */}
                      <details className="mt-2">
                        <summary className="text-xs text-gray-400 cursor-pointer hover:text-gray-600">
                          Ver detalhes técnicos
                        </summary>
                        <div className="mt-1 text-xs text-gray-500 bg-gray-100 p-2 rounded">
                          <p><strong>User Agent:</strong> {activity.user_agent}</p>
                          <p><strong>ID da Atividade:</strong> {activity.id}</p>
                        </div>
                      </details>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </AdminLayout>
  )
}
