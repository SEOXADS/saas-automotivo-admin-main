'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, Edit, Trash2, Building, Users, DollarSign, Power, PowerOff } from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import { Card, StatsCard } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal, ConfirmModal } from '../../components/ui/Modal'
import { ToastContainer } from '../../components/ui/Toast'
import { useToast } from '../../lib/hooks/useToast'
import TenantForm from '../../components/forms/TenantForm'
import { tenantApi } from '../../lib/api'
import type { Tenant } from '../../types'

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showDeactivateModal, setShowDeactivateModal] = useState(false)
  const [showActivateModal, setShowActivateModal] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deactivateLoading, setDeactivateLoading] = useState(false)
  const [activateLoading, setActivateLoading] = useState(false)
  const { success, error, toasts, removeToast } = useToast()

  useEffect(() => {
    loadTenants()
  }, [])

  const loadTenants = async () => {
    try {
      setLoading(true)

      // Debug: verificar token
      const token = localStorage.getItem('super_admin_token')
      console.log('🔑 Token presente:', !!token)

      if (!token) {
        error('Erro de autenticação', 'Token de acesso não encontrado. Faça login novamente.')
        setTenants([])
        return
      }

      console.log('📡 Chamando API tenants...')
      const { data } = await tenantApi.getAll(1, searchTerm)
      console.log('✅ Resposta da API:', data)

      setTenants(data ?? [])
    } catch (_err: unknown) {
      console.error('❌ Erro ao carregar tenants:', _err)
      error('Erro ao carregar lojas', 'Não foi possível carregar a lista de lojas.')
      setTenants([])
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedTenant) return

    try {
      setDeleteLoading(true)
      await tenantApi.delete(selectedTenant.id)
      setTenants(tenants.filter(t => t.id !== selectedTenant.id))
      success('Loja excluída!', `A loja "${selectedTenant.name}" foi excluída com sucesso.`)
      setShowDeleteModal(false)
      setSelectedTenant(null)
    } catch (_err: unknown) {
      console.error('Erro ao deletar loja:', _err)
      error('Erro ao excluir', 'Não foi possível excluir a loja.')
    } finally {
      setDeleteLoading(false)
    }
  }

  const handleDeactivate = async () => {
    if (!selectedTenant) return

    try {
      setDeactivateLoading(true)
      await tenantApi.suspend(selectedTenant.id)
      setTenants(tenants.map(t =>
        t.id === selectedTenant.id ? { ...t, status: 'suspended' as const } : t
      ))
      success('Loja desativada!', `A loja "${selectedTenant.name}" foi desativada com sucesso.`)
      setShowDeactivateModal(false)
      setSelectedTenant(null)
    } catch (_err: unknown) {
      console.error('Erro ao desativar loja:', _err)
      error('Erro ao desativar', 'Não foi possível desativar a loja.')
    } finally {
      setDeactivateLoading(false)
    }
  }

  const handleActivate = async () => {
    if (!selectedTenant) return

    try {
      setActivateLoading(true)
      await tenantApi.activate(selectedTenant.id)
      setTenants(tenants.map(t =>
        t.id === selectedTenant.id ? { ...t, status: 'active' as const } : t
      ))
      success('Loja ativada!', `A loja "${selectedTenant.name}" foi ativada com sucesso.`)
      setShowActivateModal(false)
      setSelectedTenant(null)
    } catch (_err: unknown) {
      console.error('Erro ao ativar loja:', _err)
      error('Erro ao ativar', 'Não foi possível ativar a loja.')
    } finally {
      setActivateLoading(false)
    }
  }

  const handleFormSuccess = () => {
    setShowCreateModal(false)
    setShowEditModal(false)
    setSelectedTenant(null)
    loadTenants()
  }

  const filteredTenants = tenants.filter(tenant =>
    tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tenant.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tenant.subdomain.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const stats = {
    total: tenants.length,
    active: tenants.filter(t => t.status === 'active').length,
    inactive: tenants.filter(t => t.status !== 'active').length,
    totalRevenue: tenants.reduce((sum, t) => sum + (t.monthly_revenue || 0), 0)
  }

  return (
    <AdminLayout title="Gerenciamento de Lojas">
      <ToastContainer toasts={toasts} onClose={removeToast} />

      <div className="p-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total de Lojas"
            value={stats.total}
            icon={<Building className="h-8 w-8" />}
          />
          <StatsCard
            title="Lojas Ativas"
            value={stats.active}
            icon={<Users className="h-8 w-8" />}
            changeType="increase"
          />
          <StatsCard
            title="Lojas Inativas"
            value={stats.inactive}
            icon={<PowerOff className="h-8 w-8" />}
            changeType="decrease"
          />
          <StatsCard
            title="Receita Total"
            value={`R$ ${stats.totalRevenue.toLocaleString('pt-BR')}`}
            icon={<DollarSign className="h-8 w-8" />}
            changeType="increase"
          />
        </div>

        {/* Filters and Actions */}
        <Card className="mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Lista de Lojas</h2>
              <p className="text-sm text-gray-500">Gerencie todas as lojas do sistema</p>
            </div>
            <Button
              onClick={() => setShowCreateModal(true)}
              icon={<Plus className="h-4 w-4" />}
            >
              Nova Loja
            </Button>
          </div>

          {/* Search */}
          <div className="mt-4">
            <Input
              placeholder="Buscar lojas por nome, email ou subdomínio..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
        </Card>

        {/* Tenants List */}
        <Card>
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-sm text-gray-500">Carregando lojas...</p>
            </div>
          ) : filteredTenants.length === 0 ? (
            <div className="text-center py-12">
              <Building className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma loja encontrada</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm ? 'Tente alterar os termos de busca.' : 'Comece criando uma nova loja.'}
              </p>
            </div>
          ) : (
            <div className="overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Loja
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contato
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Plano
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Receita Mensal
                    </th>
                    <th className="relative px-6 py-3">
                      <span className="sr-only">Ações</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredTenants.map((tenant) => (
                    <tr key={tenant.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                              <Building className="h-6 w-6 text-blue-600" />
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{tenant.name}</div>
                            <div className="text-sm text-gray-500">{tenant.subdomain}.webcarros.app.br</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{tenant.email}</div>
                        {tenant.phone && (
                          <div className="text-sm text-gray-500">{tenant.phone}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          tenant.plan === 'enterprise' ? 'bg-purple-100 text-purple-800' :
                          tenant.plan === 'premium' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {tenant.plan === 'enterprise' ? 'Enterprise' :
                           tenant.plan === 'premium' ? 'Premium' : 'Básico'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          tenant.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {tenant.status === 'active' ? 'Ativa' :
                           tenant.status === 'suspended' ? 'Suspensa' :
                           tenant.status === 'pending' ? 'Pendente' : 'Inativa'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        R$ {(tenant.monthly_revenue || 0).toLocaleString('pt-BR')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedTenant(tenant)
                              setShowEditModal(true)
                            }}
                            icon={<Edit className="h-4 w-4" />}
                          >
                            Editar
                          </Button>

                          {tenant.status === 'active' ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedTenant(tenant)
                                setShowDeactivateModal(true)
                              }}
                              icon={<PowerOff className="h-4 w-4" />}
                            >
                              Desativar
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedTenant(tenant)
                                setShowActivateModal(true)
                              }}
                              icon={<Power className="h-4 w-4" />}
                            >
                              Ativar
                            </Button>
                          )}

                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              setSelectedTenant(tenant)
                              setShowDeleteModal(true)
                            }}
                            icon={<Trash2 className="h-4 w-4" />}
                          >
                            Excluir
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Create/Edit Modal */}
        <Modal
          isOpen={showCreateModal || showEditModal}
          onClose={() => {
            setShowCreateModal(false)
            setShowEditModal(false)
            setSelectedTenant(null)
          }}
          title={showEditModal ? 'Editar Loja' : 'Nova Loja'}
          size="xl"
        >
          <TenantForm
            tenant={selectedTenant || undefined}
            onSuccess={handleFormSuccess}
            onCancel={() => {
              setShowCreateModal(false)
              setShowEditModal(false)
              setSelectedTenant(null)
            }}
          />
        </Modal>

        { /* Delete Confirmation Modal */ }
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false)
            setSelectedTenant(null)
          }}
          title="Confirmar Exclusão"
          message={`Tem certeza que deseja excluir a loja "${selectedTenant?.name}"? Esta ação não pode ser desfeita.`}
          confirmText="Excluir Loja"
          type="danger"
          onConfirm={handleDelete}
          loading={deleteLoading}
        />

        { /* Deactivate Confirmation Modal */ }
        <ConfirmModal
          isOpen={showDeactivateModal}
          onClose={() => {
            setShowDeactivateModal(false)
            setSelectedTenant(null)
          }}
          title="Confirmar Desativação"
          message={`Tem certeza que deseja desativar a loja "${selectedTenant?.name}"? A loja ficará inacessível até ser reativada.`}
          confirmText="Desativar Loja"
          type="warning"
          onConfirm={handleDeactivate}
          loading={deactivateLoading}
        />

        {/* Activate Confirmation Modal */}
        <ConfirmModal
          isOpen={showActivateModal}
          onClose={() => {
            setShowActivateModal(false)
            setSelectedTenant(null)
          }}
          title="Confirmar Ativação"
          message={`Tem certeza que deseja ativar a loja "${selectedTenant?.name}"? A loja ficará acessível novamente.`}
          confirmText="Ativar Loja"
          type="info"
          onConfirm={handleActivate}
          loading={activateLoading}
        />
      </div>
    </AdminLayout>
  )
}
