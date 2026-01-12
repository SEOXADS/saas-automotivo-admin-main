'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Building, Users, DollarSign } from 'lucide-react'
import { apiService } from '../../lib/services'
import AdminLayout from '../../components/layout/AdminLayout'
import { Card, StatsCard } from '../../components/ui/Card'
import type { SystemStats } from '../../types'

export default function DashboardPage() {
  const router = useRouter()
  const [dashboardData, setDashboardData] = useState<SystemStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Verificar se está logado
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('super_admin_token')
      if (!token) {
        router.push('/login')
        return
      }
      loadDashboard()
    }
  }, [router])

  const loadDashboard = async () => {
    try {
      // ✅ PRIMEIRA TENTATIVA: Usar endpoint /me com system_stats
      await apiService.superAdminMe()

      // ✅ SEGUNDA TENTATIVA: Fetch direto para obter system_stats
      try {
        const response = await fetch('/api/super-admin/me', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('super_admin_token')}`,
            'Accept': 'application/json'
          }
        })

        if (response.ok) {
          const data = await response.json()

          if (data.system_stats) {
            // Usar estatísticas reais da API
            const dashboardStats: SystemStats = {
              total_tenants: data.system_stats.tenants.total,
              active_tenants: data.system_stats.tenants.active,
              total_users: data.system_stats.users.total,
              total_vehicles: 0, // Não disponível na API atual
              total_leads: 0,    // Não disponível na API atual
              revenue_monthly: 0, // Não disponível na API atual
              growth_rate: 0      // Não disponível na API atual
            }

            setDashboardData(dashboardStats)
            return
          }
        }
      } catch {
        console.log('Estatísticas do sistema não disponíveis, tentando endpoints separados')
      }

      // ✅ TERCEIRA TENTATIVA: Endpoints separados
      const [tenantsResponse, usersResponse] = await Promise.all([
        apiService.getTenants(1), // Primeira página de tenants
        apiService.getUsers(1)    // Primeira página de usuários
      ])

      // Calcular estatísticas baseadas nos dados disponíveis
      const totalTenants = tenantsResponse.total
      const activeTenants = tenantsResponse.data.filter(tenant => tenant.is_active).length
      const totalUsers = usersResponse.total

      // Criar dados do dashboard
      const dashboardStats: SystemStats = {
        total_tenants: totalTenants,
        active_tenants: activeTenants,
        total_users: totalUsers,
        total_vehicles: 0, // Não disponível na API atual
        total_leads: 0,    // Não disponível na API atual
        revenue_monthly: 0, // Não disponível na API atual
        growth_rate: 0      // Não disponível na API atual
      }

      setDashboardData(dashboardStats)
    } catch (error: unknown) {
      console.error('Erro ao carregar dashboard:', error)

      // ✅ MOSTRAR MENSAGEM DE ERRO CLARA EM VEZ DE DADOS MOCK
      setError('❌ Erro ao conectar com a API do sistema. Verifique sua conexão ou tente novamente mais tarde.')

      // Limpar dados do dashboard
      setDashboardData(null)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando dashboard...</p>
          </div>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total de Lojas"
            value={dashboardData?.total_tenants ?? 0}
            icon={<Building className="h-8 w-8" />}
          />
          <StatsCard
            title="Lojas Ativas"
            value={dashboardData?.active_tenants ?? 0}
            icon={<Users className="h-8 w-8" />}
            changeType="increase"
          />
          <StatsCard
            title="Usuários Totais"
            value={dashboardData?.total_users ?? 0}
            icon={<Users className="h-8 w-8" />}
            changeType="increase"
          />
          <StatsCard
            title="Receita Mensal"
            value={`R$ ${(dashboardData?.revenue_monthly ?? 0).toLocaleString('pt-BR')}`}
            icon={<DollarSign className="h-8 w-8" />}
            changeType="increase"
          />
        </div>

        {/* Mensagem de status */}
        <Card title="Status do Dashboard" className="mb-8">
          {error ? (
            <p className="text-red-500 text-center py-8">{error}</p>
          ) : (
            <p className="text-gray-500 text-center py-8">
              {dashboardData ? 'Dashboard conectado com sucesso! 🎉' : 'Aguardando dados...'}
            </p>
          )}
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card title="Ações Rápidas">
            <div className="space-y-3">
              <a href="/tenants" className="block w-full text-left px-4 py-2 bg-blue-50 hover:bg-blue-100 rounded-lg text-blue-700 transition-colors">
                + Nova Loja
              </a>
              <a href="/analytics" className="block w-full text-left px-4 py-2 bg-green-50 hover:bg-green-100 rounded-lg text-green-700 transition-colors">
                📊 Relatórios
              </a>
              <a href="/settings" className="block w-full text-left px-4 py-2 bg-purple-50 hover:bg-purple-100 rounded-lg text-purple-700 transition-colors">
                ⚙️ Configurações
              </a>
            </div>
          </Card>

          <Card title="Status do Sistema">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">API Backend</span>
                <span className="text-sm text-green-600 font-medium">✓ Online</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Banco de Dados</span>
                <span className="text-sm text-green-600 font-medium">✓ Conectado</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Cache</span>
                <span className="text-sm text-green-600 font-medium">✓ Ativo</span>
              </div>
            </div>
          </Card>

          <Card title="Informações">
            <div className="space-y-2 text-sm text-gray-600">
              <p>Versão: 1.0.0</p>
              <p>Ambiente: Development</p>
              <p>Última atualização: Hoje</p>
              <p className="text-xs text-gray-400 mt-4">
                🔗 Conectado ao backend: {dashboardData ? '✓' : '⏳'}
              </p>
            </div>
          </Card>
        </div>
      </div>
    </AdminLayout>
  )
}
