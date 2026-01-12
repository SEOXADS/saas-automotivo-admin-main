'use client'

import { useState, useEffect } from 'react'
import { DollarSign, CreditCard, TrendingUp, Download, AlertCircle, CheckCircle, Clock } from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import { Card, StatsCard } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'

interface Invoice {
  id: string
  tenant_name: string
  amount: number
  status: 'paid' | 'pending' | 'overdue' | 'cancelled'
  due_date: string
  paid_date?: string
  plan: string
}

export default function BillingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('')

  useEffect(() => {
    loadInvoices()
  }, [])

  const loadInvoices = async () => {
    try {
      setLoading(true)
      // Simulando dados
      await new Promise(resolve => setTimeout(resolve, 1000))
      setInvoices([
        {
          id: 'INV-2024-001',
          tenant_name: 'Concessionária ABC',
          amount: 299.90,
          status: 'paid',
          due_date: '2024-01-15',
          paid_date: '2024-01-13',
          plan: 'Professional'
        },
        {
          id: 'INV-2024-002',
          tenant_name: 'Auto Motors',
          amount: 199.90,
          status: 'pending',
          due_date: '2024-01-20',
          plan: 'Standard'
        },
        {
          id: 'INV-2024-003',
          tenant_name: 'Veículos Premium',
          amount: 499.90,
          status: 'overdue',
          due_date: '2024-01-10',
          plan: 'Enterprise'
        },
        {
          id: 'INV-2024-004',
          tenant_name: 'CarShop',
          amount: 299.90,
          status: 'paid',
          due_date: '2024-01-18',
          paid_date: '2024-01-16',
          plan: 'Professional'
        }
      ])
    } catch (error) {
      console.error('Erro ao carregar faturas:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = invoice.tenant_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.id.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = !filterStatus || invoice.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const stats = {
    totalRevenue: invoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.amount, 0),
    pendingRevenue: invoices.filter(i => i.status === 'pending').reduce((sum, i) => sum + i.amount, 0),
    overdueRevenue: invoices.filter(i => i.status === 'overdue').reduce((sum, i) => sum + i.amount, 0),
    totalInvoices: invoices.length
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return <CheckCircle className="h-4 w-4" />
      case 'pending': return <Clock className="h-4 w-4" />
      case 'overdue': return <AlertCircle className="h-4 w-4" />
      default: return null
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'overdue': return 'bg-red-100 text-red-800'
      case 'cancelled': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid': return 'Pago'
      case 'pending': return 'Pendente'
      case 'overdue': return 'Vencido'
      case 'cancelled': return 'Cancelado'
      default: return status
    }
  }

  return (
    <AdminLayout title="Gestão Financeira">
      <div className="p-6">
        {/* Financial Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Receita Total"
            value={`R$ ${stats.totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
            change="+12%"
            changeType="increase"
            icon={<DollarSign className="h-8 w-8" />}
          />
          <StatsCard
            title="Receita Pendente"
            value={`R$ ${stats.pendingRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
            change="+5%"
            changeType="neutral"
            icon={<Clock className="h-8 w-8" />}
          />
          <StatsCard
            title="Receita Vencida"
            value={`R$ ${stats.overdueRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
            change="-8%"
            changeType="decrease"
            icon={<AlertCircle className="h-8 w-8" />}
          />
          <StatsCard
            title="Total de Faturas"
            value={stats.totalInvoices}
            change="+15%"
            changeType="increase"
            icon={<CreditCard className="h-8 w-8" />}
          />
        </div>

        {/* Revenue Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <Card title="Receita Mensal" className="h-96">
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <TrendingUp className="h-16 w-16 text-blue-500 mx-auto mb-4" />
                  <p className="text-gray-500">Gráfico de Receita Mensal</p>
                  <p className="text-sm text-gray-400">Jan-Dez 2024</p>
                </div>
              </div>
            </Card>
          </div>

          <div>
            <Card title="Resumo do Mês">
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Faturas Emitidas</span>
                  <span className="text-sm font-medium">28</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Faturas Pagas</span>
                  <span className="text-sm font-medium text-green-600">22</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Faturas Pendentes</span>
                  <span className="text-sm font-medium text-yellow-600">4</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Faturas Vencidas</span>
                  <span className="text-sm font-medium text-red-600">2</span>
                </div>
                <hr />
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-900">Taxa de Cobrança</span>
                  <span className="text-sm font-medium text-green-600">78.6%</span>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Invoices Table */}
        <Card>
          <div className="flex flex-col space-y-4 mb-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <div>
                <h3 className="text-lg font-medium text-gray-900">Faturas</h3>
                <p className="text-sm text-gray-500">Gerencie todas as faturas do sistema</p>
              </div>
              <div className="flex space-x-3">
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Download className="h-4 w-4" />}
                >
                  Exportar
                </Button>
                <Button size="sm">
                  Nova Fatura
                </Button>
              </div>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <Input
                  placeholder="Buscar faturas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="">Todos os status</option>
                  <option value="paid">Pago</option>
                  <option value="pending">Pendente</option>
                  <option value="overdue">Vencido</option>
                  <option value="cancelled">Cancelado</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-sm text-gray-500">Carregando faturas...</p>
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div className="text-center py-12">
              <CreditCard className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma fatura encontrada</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || filterStatus ? 'Tente alterar os filtros de busca.' : 'Comece criando uma nova fatura.'}
              </p>
            </div>
          ) : (
            <div className="overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fatura
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tenant
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Plano
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Valor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Vencimento
                    </th>
                    <th className="relative px-6 py-3">
                      <span className="sr-only">Ações</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredInvoices.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{invoice.id}</div>
                        {invoice.paid_date && (
                          <div className="text-xs text-gray-500">
                            Pago em {new Date(invoice.paid_date).toLocaleDateString('pt-BR')}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{invoice.tenant_name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{invoice.plan}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          R$ {invoice.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(invoice.status)}`}>
                          {getStatusIcon(invoice.status)}
                          <span className="ml-1">{getStatusText(invoice.status)}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(invoice.due_date).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Button
                          size="sm"
                          variant="outline"
                        >
                          Ver Detalhes
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </AdminLayout>
  )
}
