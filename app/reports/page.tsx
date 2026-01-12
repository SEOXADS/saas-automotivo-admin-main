'use client'

import { useState } from 'react'
import { Download, FileText, BarChart3, TrendingUp, Users, Building } from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import { Card, StatsCard } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'

export default function ReportsPage() {
  const [selectedReport, setSelectedReport] = useState('overview')
  const [dateRange, setDateRange] = useState('last_30_days')
  const [loading, setLoading] = useState(false)

  const reportTypes = [
    {
      id: 'overview',
      name: 'Visão Geral',
      description: 'Relatório completo do sistema',
      icon: BarChart3
    },
    {
      id: 'tenants',
      name: 'Relatório de Tenants',
      description: 'Performance e métricas dos tenants',
      icon: Building
    },
    {
      id: 'users',
      name: 'Relatório de Usuários',
      description: 'Atividade e engajamento dos usuários',
      icon: Users
    },
    {
      id: 'financial',
      name: 'Relatório Financeiro',
      description: 'Receitas, custos e análise financeira',
      icon: TrendingUp
    }
  ]

  const generateReport = async (type: string, format: 'pdf' | 'excel' | 'csv') => {
    try {
      setLoading(true)
      // Simular geração de relatório
      await new Promise(resolve => setTimeout(resolve, 2000))

      // Simular download
      const link = document.createElement('a')
      link.href = '#'
      link.download = `relatorio_${type}_${Date.now()}.${format}`
      link.click()

    } catch (error) {
      console.error('Erro ao gerar relatório:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AdminLayout title="Relatórios">
      <div className="p-6">
        {/* Header */}
        <Card className="mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Centro de Relatórios</h2>
              <p className="text-sm text-gray-500">Gere relatórios detalhados do sistema</p>
            </div>
            <div className="flex space-x-3">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="block px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                <option value="today">Hoje</option>
                <option value="last_7_days">Últimos 7 dias</option>
                <option value="last_30_days">Últimos 30 dias</option>
                <option value="last_3_months">Últimos 3 meses</option>
                <option value="last_year">Último ano</option>
                <option value="custom">Período personalizado</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Report Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Relatórios Gerados"
            value="142"
            change="+12%"
            changeType="increase"
            icon={<FileText className="h-8 w-8" />}
          />
          <StatsCard
            title="Downloads Mensais"
            value="89"
            change="+8%"
            changeType="increase"
            icon={<Download className="h-8 w-8" />}
          />
          <StatsCard
            title="Usuários Ativos"
            value="23"
            change="+15%"
            changeType="increase"
            icon={<Users className="h-8 w-8" />}
          />
          <StatsCard
            title="Tempo Médio"
            value="2.3s"
            change="-5%"
            changeType="increase"
            icon={<BarChart3 className="h-8 w-8" />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Report Types */}
          <div className="lg:col-span-1">
            <Card title="Tipos de Relatório">
              <div className="space-y-2">
                {reportTypes.map((report) => {
                  const Icon = report.icon
                  return (
                    <button
                      key={report.id}
                      onClick={() => setSelectedReport(report.id)}
                      className={`w-full flex items-start p-3 text-left rounded-lg transition-colors ${
                        selectedReport === report.id
                          ? 'bg-blue-50 border-blue-200 border'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <Icon className={`h-5 w-5 mt-0.5 mr-3 ${
                        selectedReport === report.id ? 'text-blue-600' : 'text-gray-400'
                      }`} />
                      <div>
                        <div className={`text-sm font-medium ${
                          selectedReport === report.id ? 'text-blue-700' : 'text-gray-900'
                        }`}>
                          {report.name}
                        </div>
                        <div className="text-xs text-gray-500">{report.description}</div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </Card>
          </div>

          {/* Report Content */}
          <div className="lg:col-span-2">
            <Card title={reportTypes.find(r => r.id === selectedReport)?.name || 'Relatório'}>
              <div className="space-y-6">
                {/* Report Preview */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Prévia do Relatório
                  </h3>
                  <p className="text-gray-500 mb-4">
                    {selectedReport === 'overview' && 'Visão geral completa com estatísticas do sistema, performance e métricas principais.'}
                    {selectedReport === 'tenants' && 'Análise detalhada dos tenants, incluindo atividade, crescimento e performance.'}
                    {selectedReport === 'users' && 'Relatório de usuários com dados de engajamento, atividade e padrões de uso.'}
                    {selectedReport === 'financial' && 'Análise financeira completa com receitas, custos e projeções.'}
                  </p>

                  {/* Mock Chart */}
                  <div className="bg-gray-100 h-48 rounded-lg flex items-center justify-center mb-6">
                    <BarChart3 className="h-16 w-16 text-gray-400" />
                  </div>
                </div>

                {/* Export Options */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Opções de Exportação</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => generateReport(selectedReport, 'pdf')}
                      loading={loading}
                      className="w-full"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      PDF
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => generateReport(selectedReport, 'excel')}
                      loading={loading}
                      className="w-full"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Excel
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => generateReport(selectedReport, 'csv')}
                      loading={loading}
                      className="w-full"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      CSV
                    </Button>
                  </div>
                </div>

                {/* Scheduled Reports */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Relatórios Agendados</h4>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">Relatório Semanal</p>
                        <p className="text-xs text-gray-500">Todas as segundas às 09:00</p>
                      </div>
                      <Button size="sm" variant="outline">
                        Configurar
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Recent Reports */}
        <div className="mt-8">
          <Card title="Relatórios Recentes">
            <div className="space-y-3">
              {[
                { name: 'Relatório Mensal - Janeiro 2024', type: 'PDF', size: '2.1 MB', date: '13/01/2024 14:30' },
                { name: 'Análise de Tenants - Q4 2023', type: 'Excel', size: '1.8 MB', date: '12/01/2024 10:15' },
                { name: 'Usuários Ativos - Dezembro', type: 'CSV', size: '543 KB', date: '11/01/2024 16:45' },
                { name: 'Financeiro - Ano 2023', type: 'PDF', size: '3.2 MB', date: '10/01/2024 09:20' }
              ].map((report, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <FileText className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{report.name}</p>
                      <p className="text-xs text-gray-500">{report.type} • {report.size} • {report.date}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </AdminLayout>
  )
}
