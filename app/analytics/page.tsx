'use client'

import { useState, useEffect } from 'react'
import { Download, TrendingUp, Users, Building, DollarSign, BarChart3 } from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import { Card, StatsCard } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { leadApi, tenantApi } from '../../lib/api'

interface AnalyticsData {
  overview: {
    total_tenants: number
    active_tenants: number
    total_users: number
    revenue_monthly: number
    growth_rate: number
  }
  charts: {
    revenue_chart: Array<{ month: string, revenue: number }>
    tenants_chart: Array<{ month: string, count: number }>
    users_chart: Array<{ month: string, count: number }>
  }
  recent_activities: Array<{
    id: number
    description: string
    tenant: string
    created_at: string
  }>
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month')

  useEffect(() => {
    loadAnalytics()
  }, [period])

  const loadAnalytics = async () => {
    try {
      setLoading(true)
      const [leadsDashboard, tenantsPage] = await Promise.all([
        leadApi.getDashboard(),
        tenantApi.getAll(1)
      ])

      setData({
        overview: {
          total_tenants: tenantsPage.total || tenantsPage.data?.length || 0,
          active_tenants: 0,
          total_users: 0,
          revenue_monthly: 0,
          growth_rate: leadsDashboard.data.conversion_rate || 0,
        },
        charts: {
          revenue_chart: [],
          tenants_chart: [],
          users_chart: []
        },
        recent_activities: []
      })
    } catch (error) {
      console.error('Erro ao carregar analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const exportReport = async (format: 'pdf' | 'csv') => {
    try {
      // Implementar exportação
      console.log(`Exportando relatório em ${format}`)
    } catch (error) {
      console.error('Erro ao exportar:', error)
    }
  }

  if (loading) {
    return (
      <AdminLayout title="Analytics">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando analytics...</p>
          </div>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout title="Analytics & Relatórios">
      <div className="p-6">
        {/* Header */}
        <Card className="mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Analytics do Sistema</h2>
              <p className="text-sm text-gray-500">Visão geral de performance e métricas</p>
            </div>
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  variant={period === 'week' ? 'primary' : 'outline'}
                  onClick={() => setPeriod('week')}
                >
                  Semana
                </Button>
                <Button
                  size="sm"
                  variant={period === 'month' ? 'primary' : 'outline'}
                  onClick={() => setPeriod('month')}
                >
                  Mês
                </Button>
                <Button
                  size="sm"
                  variant={period === 'year' ? 'primary' : 'outline'}
                  onClick={() => setPeriod('year')}
                >
                  Ano
                </Button>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => exportReport('pdf')}
                icon={<Download className="h-4 w-4" />}
              >
                Exportar PDF
              </Button>
            </div>
          </div>
        </Card>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total de Tenants"
            value={data?.overview?.total_tenants || 0}
            change="+12%"
            changeType="increase"
            icon={<Building className="h-8 w-8" />}
          />
          <StatsCard
            title="Tenants Ativos"
            value={data?.overview?.active_tenants || 0}
            change="+8%"
            changeType="increase"
            icon={<Users className="h-8 w-8" />}
          />
          <StatsCard
            title="Total de Usuários"
            value={data?.overview?.total_users || 0}
            change="+15%"
            changeType="increase"
            icon={<Users className="h-8 w-8" />}
          />
          <StatsCard
            title="Receita Mensal"
            value={`R$ ${(data?.overview?.revenue_monthly || 0).toLocaleString('pt-BR')}`}
            change="+22%"
            changeType="increase"
            icon={<DollarSign className="h-8 w-8" />}
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Chart */}
          <Card title="Receita por Período" className="h-96">
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Gráfico de Receita</p>
                <p className="text-sm text-gray-400">
                  {data?.charts?.revenue_chart?.length || 0} pontos de dados
                </p>
              </div>
            </div>
          </Card>

          {/* Tenants Growth Chart */}
          <Card title="Crescimento de Tenants" className="h-96">
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <TrendingUp className="h-16 w-16 text-green-500 mx-auto mb-4" />
                <p className="text-gray-500">Gráfico de Crescimento</p>
                <p className="text-sm text-gray-400">
                  Taxa de crescimento: {data?.overview?.growth_rate || 0}%
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Detailed Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Top Performing Tenants */}
          <Card title="Top Tenants" className="lg:col-span-2">
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((item) => (
                <div key={item} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <Building className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Tenant {item}</p>
                      <p className="text-xs text-gray-500">tenant{item}@exemplo.com</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">R$ {(1000 * item).toLocaleString('pt-BR')}</p>
                    <p className="text-xs text-green-600">+{item * 2}%</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Recent Activities */}
          <Card title="Atividades Recentes">
            <div className="space-y-3">
              {data?.recent_activities?.slice(0, 6).map((activity) => (
                <div key={activity.id} className="border-l-2 border-blue-200 pl-3">
                  <p className="text-sm text-gray-900">{activity.description}</p>
                  <p className="text-xs text-gray-500">{activity.tenant}</p>
                  <p className="text-xs text-gray-400">{activity.created_at}</p>
                </div>
              )) || [1, 2, 3, 4, 5].map((item) => (
                <div key={item} className="border-l-2 border-blue-200 pl-3">
                  <p className="text-sm text-gray-900">Novo tenant criado</p>
                  <p className="text-xs text-gray-500">tenant{item}@exemplo.com</p>
                  <p className="text-xs text-gray-400">há {item} horas</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Performance Metrics */}
        <div className="mt-8">
          <Card title="Métricas de Performance">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">98.5%</div>
                <div className="text-sm text-gray-500">Uptime do Sistema</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">245ms</div>
                <div className="text-sm text-gray-500">Tempo de Resposta Médio</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">99.2%</div>
                <div className="text-sm text-gray-500">Taxa de Satisfação</div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </AdminLayout>
  )
}
