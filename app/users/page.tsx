'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, Download, UserCheck, UserX, Mail, Shield } from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import { Card, StatsCard } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { tenantApi, userApi } from '../../lib/api'
import type { Tenant, User as AppUser } from '../../types'

export default function UsersPage() {
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [selectedTenantId, setSelectedTenantId] = useState<number | ''>('')
  const [users, setUsers] = useState<AppUser[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null)
  const [showUserModal, setShowUserModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showDeactivateModal, setShowDeactivateModal] = useState(false)
  const [showActivateModal, setShowActivateModal] = useState(false)
  const [createLoading, setCreateLoading] = useState(false)
  const [editLoading, setEditLoading] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deactivateLoading, setDeactivateLoading] = useState(false)
  const [activateLoading, setActivateLoading] = useState(false)
  const [editingUser, setEditingUser] = useState<AppUser | null>(null)
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: 'user'
  })

  useEffect(() => {
    init()
  }, [])

  useEffect(() => {
    if (selectedTenantId) {
      loadUsers(Number(selectedTenantId))
    }
  }, [selectedTenantId])

  const init = async () => {
    try {
      setLoading(true)
      const tenantsPage = await tenantApi.getAll(1)
      setTenants(tenantsPage.data)
      if (tenantsPage.data.length > 0) {
        setSelectedTenantId(tenantsPage.data[0].id)
      }
    } catch (error: unknown) {
      console.error('Erro ao carregar tenants:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadUsers = async (tenantId: number) => {
    try {
      setLoading(true)
      console.log('🔍 Carregando usuários para tenant:', tenantId)

      // Usar a API real para buscar usuários
      const response = await userApi.getAll(1, '', tenantId)
      console.log('📡 Resposta da API:', response)

      if (response && response.data && Array.isArray(response.data)) {
        setUsers(response.data)
        console.log('✅ Usuários carregados da API:', response.data.length)
      } else {
        console.log('⚠️ Resposta inválida da API:', response)
        setUsers([])
      }
    } catch (error: unknown) {
      console.error('❌ Erro ao carregar usuários:', error)
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTenantId) return

    try {
      setCreateLoading(true)
      const tenant = tenants.find(t => t.id === Number(selectedTenantId))
      const tenantSub = tenant?.subdomain || ''

      const userData = {
        name: newUser.name,
        email: newUser.email,
        password: newUser.password,
        password_confirmation: newUser.password_confirmation,
        role: newUser.role as 'admin' | 'manager' | 'salesperson' | 'user',
        tenant_subdomain: tenantSub,
      }

      console.log('📤 Dados sendo enviados:', userData)
      console.log('🔑 Token presente:', !!localStorage.getItem('super_admin_token'))

      const response = await userApi.create(userData)
      console.log('✅ Usuário criado com sucesso:', response)

      setShowUserModal(false)
      setNewUser({ name: '', email: '', password: '', password_confirmation: '', role: 'user' })
      await loadUsers(Number(selectedTenantId))
      alert('Usuário criado com sucesso!')
    } catch (error: unknown) {
      console.error('❌ Erro ao criar usuário:', error)

      // Mostrar detalhes do erro
      let errorMessage = 'Não foi possível criar o usuário.'

      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { status?: number; data?: { message?: string; errors?: unknown } } }
        if (axiosError.response?.status === 500) {
          errorMessage = `Erro interno do servidor (500): ${axiosError.response?.data?.message || 'Erro desconhecido'}`
        } else if (axiosError.response?.status === 422) {
          errorMessage = `Erro de validação: ${JSON.stringify(axiosError.response?.data?.errors || axiosError.response?.data)}`
        } else if (axiosError.response?.status === 401) {
          errorMessage = 'Erro de autenticação. Faça login novamente.'
        } else {
          errorMessage = `Erro ${axiosError.response?.status}: ${axiosError.response?.data?.message || 'Erro desconhecido'}`
        }
      }

      alert(`Erro ao criar usuário:\n${errorMessage}`)
    } finally {
      setCreateLoading(false)
    }
  }

  const handleDeleteUser = async () => {
    if (!selectedUser || !selectedTenantId) return

    try {
      setDeleteLoading(true)
      await userApi.delete(Number(selectedTenantId), selectedUser.id)
      setUsers(users.filter(u => u.id !== selectedUser.id))
      alert('Usuário excluído com sucesso!')
      setShowDeleteModal(false)
      setSelectedUser(null)
    } catch (error: unknown) {
      console.error('Erro ao deletar usuário:', error)
      alert('Não foi possível excluir o usuário.')
    } finally {
      setDeleteLoading(false)
    }
  }

  const handleDeactivateUser = async () => {
    if (!selectedUser || !selectedTenantId) return

    try {
      setDeactivateLoading(true)
      await userApi.deactivate(Number(selectedTenantId), selectedUser.id)
      setUsers(users.map(u =>
        u.id === selectedUser.id ? { ...u, is_active: false } : u
      ))
      alert('Usuário desativado com sucesso!')
      setShowDeactivateModal(false)
      setSelectedUser(null)
    } catch (error: unknown) {
      console.error('Erro ao desativar usuário:', error)
      alert('Não foi possível desativar o usuário.')
    } finally {
      setDeactivateLoading(false)
    }
  }

  const handleActivateUser = async () => {
    if (!selectedUser || !selectedTenantId) return

    try {
      setActivateLoading(true)
      await userApi.activate(Number(selectedTenantId), selectedUser.id)
      setUsers(users.map(u =>
        u.id === selectedUser.id ? { ...u, is_active: true } : u
      ))
      alert('Usuário ativado com sucesso!')
      setShowActivateModal(false)
      setSelectedUser(null)
    } catch (error: unknown) {
      console.error('Erro ao ativar usuário:', error)
      alert('Não foi possível ativar o usuário.')
    } finally {
      setActivateLoading(false)
    }
  }

  const handleEditUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser || !selectedTenantId) return

    try {
      setEditLoading(true)
      const updateData = {
        name: editingUser.name,
        email: editingUser.email,
        role: editingUser.role
      }

      console.log('📤 Dados para atualização:', updateData)

      await userApi.update(Number(selectedTenantId), editingUser.id, updateData)
      console.log('✅ Usuário atualizado com sucesso')

      // Atualizar a lista de usuários
      setUsers(users.map(u =>
        u.id === editingUser.id ? { ...u, ...updateData } : u
      ))

      setShowEditModal(false)
      setEditingUser(null)
      alert('Usuário atualizado com sucesso!')
    } catch (error: unknown) {
      console.error('❌ Erro ao atualizar usuário:', error)
      alert('Não foi possível atualizar o usuário.')
    } finally {
      setEditLoading(false)
    }
  }

  const startEditUser = (user: AppUser) => {
    setEditingUser({ ...user })
    setShowEditModal(true)
  }

  const getUserStatus = (u: AppUser): 'active' | 'inactive' | 'pending' => (u.is_active ? 'active' : 'inactive')

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRole = !filterRole || user.role === filterRole
    const matchesStatus = !filterStatus || getUserStatus(user) === filterStatus

    return matchesSearch && matchesRole && matchesStatus
  })

  const stats = {
    total: users.length,
    active: users.filter(u => u.is_active).length,
    inactive: users.filter(u => !u.is_active).length,
    pending: 0
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800'
      case 'manager': return 'bg-blue-100 text-blue-800'
      case 'salesperson': return 'bg-amber-100 text-amber-800'
      case 'user': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'inactive': return 'bg-red-100 text-red-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTenantName = (tenantId: number) =>
    tenants.find(t => t.id === tenantId)?.name || `#${tenantId}`

  return (
    <AdminLayout title="Gerenciamento de Usuários">
      <div className="p-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total de Usuários"
            value={stats.total}
            icon={<Shield className="h-8 w-8" />}
          />
          <StatsCard
            title="Usuários Ativos"
            value={stats.active}
            icon={<UserCheck className="h-8 w-8" />}
            changeType="increase"
          />
          <StatsCard
            title="Usuários Inativos"
            value={stats.inactive}
            icon={<UserX className="h-8 w-8" />}
            changeType="decrease"
          />
          <StatsCard
            title="Pendentes"
            value={stats.pending}
            icon={<Mail className="h-8 w-8" />}
            changeType="neutral"
          />
        </div>

        {/* Filters and Actions */}
        <Card className="mb-6">
          <div className="flex flex-col space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Lista de Usuários</h2>
                <p className="text-sm text-gray-500">Gerencie usuários de todos os tenants</p>
              </div>
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
              <select
                value={selectedTenantId}
                onChange={(e) => setSelectedTenantId(e.target.value ? Number(e.target.value) : '')}
                className="block px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                <option value="">Selecione um tenant</option>
                {tenants.map(t => (
                  <option key={t.id} value={t.id}>{t.name} ({t.subdomain})</option>
                ))}
              </select>
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Download className="h-4 w-4" />}
                >
                  Exportar
                </Button>
                <Button
                  onClick={() => setShowUserModal(true)}
                  icon={<Plus className="h-4 w-4" />}
                >
                  Novo Usuário
                </Button>
              </div>
            </div>

            {/* Search and Filters */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <Input
                  placeholder="Buscar usuários..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  leftIcon={<Search className="h-4 w-4" />}
                />
              </div>
              <div>
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="">Todos os cargos</option>
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                  <option value="salesperson">Vendas</option>
                  <option value="user">Usuário</option>
                </select>
              </div>
              <div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="">Todos os status</option>
                  <option value="active">Ativo</option>
                  <option value="inactive">Inativo</option>
                  <option value="pending">Pendente</option>
                </select>
              </div>
            </div>
          </div>
        </Card>

        {/* Users List */}
        <Card>
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-sm text-gray-500">Carregando usuários...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-12">
              <Shield className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum usuário encontrado</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || filterRole || filterStatus ? 'Tente alterar os filtros de busca.' : 'Comece criando um novo usuário.'}
              </p>
            </div>
          ) : (
            <div className="overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Usuário
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tenant
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cargo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Último Login
                    </th>
                    <th className="relative px-6 py-3">
                      <span className="sr-only">Ações</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                              <span className="text-blue-600 font-medium text-sm">
                                {user.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{user.name}</div>
                            <div className="text-sm text-gray-500">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{getTenantName(user.tenant_id)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(user.role)}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {(() => {
                          const status = getUserStatus(user)
                          return (
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(status)}`}>
                              {status === 'active' ? 'Ativo' : status === 'inactive' ? 'Inativo' : 'Pendente'}
                            </span>
                          )
                        })()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {user.last_login ? new Date(user.last_login).toLocaleDateString('pt-BR') : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedUser(user)
                              setShowUserModal(true)
                            }}
                          >
                            Ver Detalhes
                          </Button>

                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => startEditUser(user)}
                          >
                            Editar
                          </Button>

                          {user.is_active ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedUser(user)
                                setShowDeactivateModal(true)
                              }}
                            >
                              Desativar
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedUser(user)
                                setShowActivateModal(true)
                              }}
                            >
                              Ativar
                            </Button>
                          )}

                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              setSelectedUser(user)
                              setShowDeleteModal(true)
                            }}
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

        {/* User Detail Modal */}
        <Modal
          isOpen={showUserModal}
          onClose={() => {
            setShowUserModal(false)
            setSelectedUser(null)
          }}
          title={selectedUser ? 'Detalhes do Usuário' : 'Novo Usuário'}
          size="lg"
        >
          {selectedUser ? (
            <UserDetailForm
              user={selectedUser}
              onClose={() => {
                setShowUserModal(false)
                setSelectedUser(null)
              }}
            />
          ) : (
            <form className="space-y-4" onSubmit={handleCreateUser}>
              <Input label="Nome" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} />
              <Input label="Email" type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Senha" type="password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} />
                <Input label="Confirmar Senha" type="password" value={newUser.password_confirmation} onChange={(e) => setNewUser({ ...newUser, password_confirmation: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cargo</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="user">Usuário</option>
                  <option value="manager">Manager</option>
                  <option value="salesperson">Vendas</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="flex justify-end space-x-3">
                <Button type="button" variant="outline" onClick={() => setShowUserModal(false)}>Cancelar</Button>
                <Button type="submit" loading={createLoading}>Criar Usuário</Button>
              </div>
            </form>
          )}
        </Modal>

        {/* Edit User Modal */}
        <Modal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          title="Editar Usuário"
          size="lg"
        >
          <form className="space-y-4" onSubmit={handleEditUser}>
            <Input
              label="Nome"
              value={editingUser?.name || ''}
              onChange={(e) => setEditingUser(editingUser ? { ...editingUser, name: e.target.value } : null)}
            />
            <Input
              label="Email"
              type="email"
              value={editingUser?.email || ''}
              onChange={(e) => setEditingUser(editingUser ? { ...editingUser, email: e.target.value } : null)}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cargo</label>
              <select
                value={editingUser?.role || 'user'}
                onChange={(e) => setEditingUser(editingUser ? { ...editingUser, role: e.target.value as 'admin' | 'manager' | 'salesperson' | 'user' } : null)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                <option value="user">Usuário</option>
                <option value="manager">Manager</option>
                <option value="salesperson">Vendas</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="flex justify-end space-x-3">
              <Button type="button" variant="outline" onClick={() => setShowEditModal(false)}>Cancelar</Button>
              <Button type="submit" loading={editLoading}>Salvar Alterações</Button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Confirmar Exclusão"
          size="sm"
        >
          <div className="py-6 text-center">
            <UserX className="mx-auto h-12 w-12 text-red-500" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">
              Deseja excluir este usuário?
            </h3>
            <div className="mt-2 px-7 py-3">
              <p className="text-sm text-gray-500">
                Esta ação não pode ser desfeita. Isso excluirá permanentemente o usuário e seus dados.
              </p>
            </div>
            <div className="items-center px-4 py-3">
              <Button variant="outline" onClick={() => setShowDeleteModal(false)} className="mr-2">
                Cancelar
              </Button>
              <Button variant="danger" onClick={handleDeleteUser} loading={deleteLoading}>
                Excluir
              </Button>
            </div>
          </div>
        </Modal>

        {/* Deactivate Confirmation Modal */}
        <Modal
          isOpen={showDeactivateModal}
          onClose={() => setShowDeactivateModal(false)}
          title="Confirmar Desativação"
          size="sm"
        >
          <div className="py-6 text-center">
            <UserX className="mx-auto h-12 w-12 text-red-500" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">
              Deseja desativar este usuário?
            </h3>
            <div className="mt-2 px-7 py-3">
              <p className="text-sm text-gray-500">
                Esta ação desativará o usuário, removendo-o temporariamente da aplicação.
              </p>
            </div>
            <div className="items-center px-4 py-3">
              <Button variant="outline" onClick={() => setShowDeactivateModal(false)} className="mr-2">
                Cancelar
              </Button>
              <Button variant="danger" onClick={handleDeactivateUser} loading={deactivateLoading}>
                Desativar
              </Button>
            </div>
          </div>
        </Modal>

        {/* Activate Confirmation Modal */}
        <Modal
          isOpen={showActivateModal}
          onClose={() => setShowActivateModal(false)}
          title="Confirmar Ativação"
          size="sm"
        >
          <div className="py-6 text-center">
            <UserCheck className="mx-auto h-12 w-12 text-green-500" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">
              Deseja ativar este usuário?
            </h3>
            <div className="mt-2 px-7 py-3">
              <p className="text-sm text-gray-500">
                Esta ação reativará o usuário, permitindo que ele acesse a aplicação novamente.
              </p>
            </div>
            <div className="items-center px-4 py-3">
              <Button variant="outline" onClick={() => setShowActivateModal(false)} className="mr-2">
                Cancelar
              </Button>
              <Button variant="success" onClick={handleActivateUser} loading={activateLoading}>
                Ativar
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AdminLayout>
  )
}

function UserDetailForm({ user, onClose }: { user: AppUser | null, onClose: () => void }) {
  if (!user) {
    return (
      <div className="space-y-4">
        <p className="text-gray-500">Formulário para criar novo usuário em desenvolvimento...</p>
        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Nome</label>
          <p className="mt-1 text-sm text-gray-900">{user.name}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Email</label>
          <p className="mt-1 text-sm text-gray-900">{user.email}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Tenant</label>
          <p className="mt-1 text-sm text-gray-900">{user.tenant_id}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Cargo</label>
          <p className="mt-1 text-sm text-gray-900 capitalize">{user.role}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Status</label>
          <p className="mt-1 text-sm text-gray-900 capitalize">{user.is_active ? 'active' : 'inactive'}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Último Login</label>
          <p className="mt-1 text-sm text-gray-900">{user.last_login ? new Date(user.last_login).toLocaleString('pt-BR') : '-'}</p>
        </div>
      </div>

      <div className="flex justify-end space-x-3">
        <Button variant="outline" onClick={onClose}>
          Fechar
        </Button>
        <Button variant="secondary">
          Editar
        </Button>
        <Button variant="danger">
          Suspender
        </Button>
      </div>
    </div>
  )
}
