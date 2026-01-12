'use client'

import { useState, useEffect } from 'react'
import { Save, RefreshCw, Shield, Mail, Database, Globe, Bell, Key, Trash2, Plus, Edit } from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal, ConfirmModal } from '../../components/ui/Modal'
import { ToastContainer } from '../../components/ui/Toast'
import { useToast } from '../../lib/hooks/useToast'
import { tenantApi, systemSettingsApi } from '../../lib/api'

interface SystemSetting {
  id: number
  key: string
  value: string
  description: string
  category: 'general' | 'email' | 'security' | 'backup' | 'notification'
  is_editable: boolean
  created_at: string
  updated_at: string
}

interface CreateSettingData {
  key: string
  value: string
  description: string
  category: 'general' | 'email' | 'security' | 'backup' | 'notification'
}

interface UpdateSettingData {
  value: string
  description?: string
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SystemSetting[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedSetting, setSelectedSetting] = useState<SystemSetting | null>(null)
  const [editingSetting, setEditingSetting] = useState<SystemSetting | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [newSetting, setNewSetting] = useState<CreateSettingData>({
    key: '',
    value: '',
    description: '',
    category: 'general'
  })
  const { success, error, toasts, removeToast } = useToast()

  // Configurações padrão do sistema
  const defaultSettings: SystemSetting[] = [
    {
      id: 1,
      key: 'site_name',
      value: 'SaaS Automotivo Admin',
      description: 'Nome do sistema',
      category: 'general',
      is_editable: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 2,
      key: 'site_description',
      value: 'Sistema de administração para concessionárias',
      description: 'Descrição do sistema',
      category: 'general',
      is_editable: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 3,
      key: 'smtp_host',
      value: 'smtp.gmail.com',
      description: 'Servidor SMTP para envio de emails',
      category: 'email',
      is_editable: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 4,
      key: 'smtp_port',
      value: '587',
      description: 'Porta do servidor SMTP',
      category: 'email',
      is_editable: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 5,
      key: 'session_timeout',
      value: '3600',
      description: 'Tempo de sessão em segundos',
      category: 'security',
      is_editable: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 6,
      key: 'max_login_attempts',
      value: '5',
      description: 'Máximo de tentativas de login',
      category: 'security',
      is_editable: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 7,
      key: 'backup_frequency',
      value: 'daily',
      description: 'Frequência de backup automático',
      category: 'backup',
      is_editable: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 8,
      key: 'notification_email',
      value: 'admin@webcarros.app.br',
      description: 'Email para notificações do sistema',
      category: 'notification',
      is_editable: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ]

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      setLoading(true)

      // Carregar configurações de todas as categorias
      const [generalSettings, securitySettings, databaseSettings, notificationSettings] = await Promise.all([
        systemSettingsApi.getGeneral().catch(() => ({ data: {} })),
        systemSettingsApi.getSecurity().catch(() => ({ data: {} })),
        systemSettingsApi.getDatabase().catch(() => ({ data: {} })),
        systemSettingsApi.getNotifications().catch(() => ({ data: {} }))
      ])

      // Converter as configurações da API para o formato local
      const apiSettings: SystemSetting[] = []
      let idCounter = 1

      // Configurações Gerais
      if (generalSettings.data) {
        Object.entries(generalSettings.data).forEach(([key, value]) => {
          apiSettings.push({
            id: idCounter++,
            key,
            value: String(value),
            description: `Configuração geral: ${key}`,
            category: 'general',
            is_editable: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
        })
      }

      // Configurações de Segurança
      if (securitySettings.data) {
        Object.entries(securitySettings.data).forEach(([key, value]) => {
          apiSettings.push({
            id: idCounter++,
            key,
            value: String(value),
            description: `Configuração de segurança: ${key}`,
            category: 'security',
            is_editable: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
        })
      }

      // Configurações de Banco de Dados
      if (databaseSettings.data) {
        Object.entries(databaseSettings.data).forEach(([key, value]) => {
          apiSettings.push({
            id: idCounter++,
            key,
            value: String(value),
            description: `Configuração de banco: ${key}`,
            category: 'backup',
            is_editable: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
        })
      }

      // Configurações de Notificações
      if (notificationSettings.data) {
        Object.entries(notificationSettings.data).forEach(([key, value]) => {
          apiSettings.push({
            id: idCounter++,
            key,
            value: String(value),
            description: `Configuração de notificação: ${key}`,
            category: 'notification',
            is_editable: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
        })
      }

      // Se não houver configurações da API, usar as padrão
      if (apiSettings.length === 0) {
        console.log('⚠️ Nenhuma configuração encontrada na API, usando configurações padrão')
        setSettings(defaultSettings)
      } else {
        console.log('✅ Configurações carregadas da API:', apiSettings.length)
        setSettings(apiSettings)
      }
    } catch (err: unknown) {
      console.error('Erro ao carregar configurações:', err)
      error('Erro ao carregar', 'Não foi possível carregar as configurações do sistema.')
      // Usar configurações padrão como fallback
      setSettings(defaultSettings)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveAll = async () => {
    try {
      setSaving(true)

      // Agrupar configurações por categoria
      const settingsByCategory = settings.reduce((acc, setting) => {
        if (!acc[setting.category]) {
          acc[setting.category] = {}
        }
        acc[setting.category][setting.key] = setting.value
        return acc
      }, {} as Record<string, Record<string, string>>)

      // Salvar cada categoria na API correspondente
      const savePromises = Object.entries(settingsByCategory).map(async ([category, categorySettings]) => {
        try {
          switch (category) {
            case 'general':
              await systemSettingsApi.saveGeneral(categorySettings)
              break
            case 'security':
              await systemSettingsApi.saveSecurity(categorySettings)
              break
            case 'backup':
              await systemSettingsApi.saveDatabase(categorySettings)
              break
            case 'notification':
              await systemSettingsApi.saveNotifications(categorySettings)
              break
            case 'email':
              // Email settings podem ser salvos em general ou notifications
              await systemSettingsApi.saveGeneral(categorySettings)
              break
            default:
              console.log(`⚠️ Categoria não mapeada: ${category}`)
          }
        } catch (error) {
          console.error(`❌ Erro ao salvar categoria ${category}:`, error)
          throw error
        }
      })

      await Promise.all(savePromises)
      success('Configurações salvas!', 'Todas as configurações foram salvas com sucesso na API.')
    } catch (err: unknown) {
      console.error('Erro ao salvar configurações:', err)
      error('Erro ao salvar', 'Não foi possível salvar as configurações na API.')
    } finally {
      setSaving(false)
    }
  }

  const handleCreateSetting = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const newId = Math.max(...settings.map(s => s.id)) + 1
      const setting: SystemSetting = {
        ...newSetting,
        id: newId,
        is_editable: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      setSettings([...settings, setting])
      setShowCreateModal(false)
      setNewSetting({ key: '', value: '', description: '', category: 'general' })
      success('Configuração criada!', 'Nova configuração foi criada com sucesso.')
    } catch (err: unknown) {
      console.error('Erro ao criar configuração:', err)
      error('Erro ao criar', 'Não foi possível criar a configuração.')
    }
  }

  const handleUpdateSetting = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingSetting) return

    try {
      setSettings(settings.map(s =>
        s.id === editingSetting.id
          ? { ...s, ...editingSetting, updated_at: new Date().toISOString() }
          : s
      ))
      setShowEditModal(false)
      setEditingSetting(null)
      success('Configuração atualizada!', 'Configuração foi atualizada com sucesso.')
    } catch (err: unknown) {
      console.error('Erro ao atualizar configuração:', err)
      error('Erro ao atualizar', 'Não foi possível atualizar a configuração.')
    }
  }

  const handleDeleteSetting = async () => {
    if (!selectedSetting) return

    try {
      setDeleteLoading(true)
      setSettings(settings.filter(s => s.id !== selectedSetting.id))
      setShowDeleteModal(false)
      setSelectedSetting(null)
      success('Configuração excluída!', 'Configuração foi excluída com sucesso.')
    } catch (err: unknown) {
      console.error('Erro ao excluir configuração:', err)
      error('Erro ao excluir', 'Não foi possível excluir a configuração.')
    } finally {
      setDeleteLoading(false)
    }
  }

  const startEditSetting = (setting: SystemSetting) => {
    setEditingSetting({ ...setting })
    setShowEditModal(true)
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'general': return <Globe className="h-4 w-4" />
      case 'email': return <Mail className="h-4 w-4" />
      case 'security': return <Shield className="h-4 w-4" />
      case 'backup': return <Database className="h-4 w-4" />
      case 'notification': return <Bell className="h-4 w-4" />
      default: return <Key className="h-4 w-4" />
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'general': return 'bg-blue-100 text-blue-800'
      case 'email': return 'bg-green-100 text-green-800'
      case 'security': return 'bg-red-100 text-red-800'
      case 'backup': return 'bg-purple-100 text-purple-800'
      case 'notification': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getCategoryName = (category: string) => {
    switch (category) {
      case 'general': return 'Geral'
      case 'email': return 'Email'
      case 'security': return 'Segurança'
      case 'backup': return 'Backup'
      case 'notification': return 'Notificações'
      default: return 'Outro'
    }
  }

  const groupedSettings = settings.reduce((acc, setting) => {
    if (!acc[setting.category]) {
      acc[setting.category] = []
    }
    acc[setting.category].push(setting)
    return acc
  }, {} as Record<string, SystemSetting[]>)

  return (
    <AdminLayout title="Configurações do Sistema">
      <ToastContainer toasts={toasts} onClose={removeToast} />

      <div className="p-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Configurações do Sistema</h1>
              <p className="text-gray-600">Gerencie as configurações globais do sistema</p>
            </div>
            <div className="flex space-x-3">
              <Button
                variant="outline"
                icon={<RefreshCw className="h-4 w-4" />}
                onClick={loadSettings}
                disabled={loading}
              >
                Recarregar
              </Button>
              <Button
                icon={<Save className="h-4 w-4" />}
                onClick={handleSaveAll}
                loading={saving}
              >
                Salvar Todas
              </Button>
              <Button
                variant="secondary"
                icon={<Plus className="h-4 w-4" />}
                onClick={() => setShowCreateModal(true)}
              >
                Nova Configuração
              </Button>
            </div>
          </div>
        </div>

        {/* Settings by Category */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-sm text-gray-500">Carregando configurações...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedSettings).map(([category, categorySettings]) => (
              <Card key={category} title={`${getCategoryName(category)}`}>
                <div className="space-y-4">
                  {categorySettings.map((setting) => (
                    <div key={setting.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          {getCategoryIcon(setting.category)}
                          <div>
                            <h3 className="font-medium text-gray-900">{setting.key}</h3>
                            <p className="text-sm text-gray-500">{setting.description}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <div className="text-right">
                          <div className="text-sm font-medium text-gray-900">{setting.value}</div>
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCategoryColor(setting.category)}`}>
                            {getCategoryName(setting.category)}
                          </span>
                        </div>

                        {setting.is_editable && (
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              icon={<Edit className="h-4 w-4" />}
                              onClick={() => startEditSetting(setting)}
                            >
                              Editar
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              icon={<Trash2 className="h-4 w-4" />}
                              onClick={() => {
                                setSelectedSetting(setting)
                                setShowDeleteModal(true)
                              }}
                            >
                              Excluir
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Create Setting Modal */}
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Nova Configuração"
          size="lg"
        >
          <form onSubmit={handleCreateSetting} className="space-y-4">
            <Input
              label="Chave *"
              placeholder="Ex: site_name"
              value={newSetting.key}
              onChange={(e) => setNewSetting({ ...newSetting, key: e.target.value })}
              required
            />

            <Input
              label="Valor *"
              placeholder="Ex: Nome do Sistema"
              value={newSetting.value}
              onChange={(e) => setNewSetting({ ...newSetting, value: e.target.value })}
              required
            />

            <Input
              label="Descrição"
              placeholder="Descrição da configuração"
              value={newSetting.description}
              onChange={(e) => setNewSetting({ ...newSetting, description: e.target.value })}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Categoria *</label>
              <select
                value={newSetting.category}
                onChange={(e) => setNewSetting({ ...newSetting, category: e.target.value as any })}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                required
              >
                <option value="general">Geral</option>
                <option value="email">Email</option>
                <option value="security">Segurança</option>
                <option value="backup">Backup</option>
                <option value="notification">Notificações</option>
              </select>
            </div>

            <div className="flex justify-end space-x-3">
              <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>
                Cancelar
              </Button>
              <Button type="submit">
                Criar Configuração
              </Button>
            </div>
          </form>
        </Modal>

        {/* Edit Setting Modal */}
        <Modal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          title="Editar Configuração"
          size="lg"
        >
          {editingSetting && (
            <form onSubmit={handleUpdateSetting} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Chave</label>
                <input
                  type="text"
                  value={editingSetting.key}
                  disabled
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 text-gray-500 sm:text-sm"
                />
              </div>

              <Input
                label="Valor *"
                placeholder="Novo valor"
                value={editingSetting.value}
                onChange={(e) => setEditingSetting({ ...editingSetting, value: e.target.value })}
                required
              />

              <Input
                label="Descrição"
                placeholder="Descrição da configuração"
                value={editingSetting.description}
                onChange={(e) => setEditingSetting({ ...editingSetting, description: e.target.value })}
              />

              <div className="flex justify-end space-x-3">
                <Button type="button" variant="outline" onClick={() => setShowEditModal(false)}>
                  Cancelar
                </Button>
                <Button type="submit">
                  Salvar Alterações
                </Button>
              </div>
            </form>
          )}
        </Modal>

        {/* Delete Confirmation Modal */}
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false)
            setSelectedSetting(null)
          }}
          title="Confirmar Exclusão"
          message={`Tem certeza que deseja excluir a configuração "${selectedSetting?.key}"? Esta ação não pode ser desfeita.`}
          confirmText="Excluir Configuração"
          type="danger"
          onConfirm={handleDeleteSetting}
          loading={deleteLoading}
        />
      </div>
    </AdminLayout>
  )
}
