'use client'

import { useState } from 'react'
import { Building, Mail, Globe, Phone, FileText, MapPin, User, Shield, CreditCard, Search } from 'lucide-react'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'
import { useForm } from '../../lib/hooks/useForm'
import { useCep } from '../../lib/hooks/useCep'
import { createTenantSchema, updateTenantSchema, CreateTenantData, UpdateTenantData } from '../../lib/validations'
import { tenantApi } from '../../lib/api'
import { useToast } from '../../lib/hooks/useToast'
import type { Tenant } from '../../types'
import React from 'react'

interface TenantFormProps {
  tenant?: Tenant
  onSuccess: () => void
  onCancel: () => void
}

export default function TenantForm({ tenant, onSuccess, onCancel }: TenantFormProps) {
  const { success, error } = useToast()
  const [showAdvanced, setShowAdvanced] = useState(false)
  const { cepData, loading: cepLoading, error: cepError, searchCep, clearCep } = useCep()

  const isEditing = !!tenant
  const schema = isEditing ? updateTenantSchema : createTenantSchema

  const {
    values,
    errors,
    isSubmitting,
    handleSubmit,
    getFieldProps,
    setValue
  } = useForm<CreateTenantData | UpdateTenantData>({
    schema,
    initialValues: tenant ? {
      name: tenant.name,
      email: tenant.email,
      domain: tenant.domain,
      description: tenant.description || '',
      phone: tenant.phone || '',
      cnpj: tenant.cnpj || '',
      address: tenant.address || {}
    } : {
      name: '',
      email: '',
      domain: '',
      subdomain: '',
      plan: 'basic' as const,
      admin_name: '',
      admin_email: '',
      admin_password: '',
      admin_password_confirmation: '',
      description: '',
      phone: '',
      cnpj: '',
      address: {}
    },
    onSubmit: async (data) => {
      try {
        if (isEditing && tenant) {
          await tenantApi.update(tenant.id, data as UpdateTenantData)
          success('Tenant atualizado!', 'As informações foram salvas com sucesso.')
        } else {
          await tenantApi.create(data as CreateTenantData)
          success('Tenant criado!', 'O novo tenant foi criado com sucesso.')
        }
        onSuccess()
      } catch (err: unknown) {
        const errorMessage = err && typeof err === 'object' && 'response' in err &&
          err.response && typeof err.response === 'object' && 'data' in err.response &&
          err.response.data && typeof err.response.data === 'object' && 'message' in err.response.data
          ? String(err.response.data.message)
          : 'Ocorreu um erro ao salvar o tenant.'
        error('Erro ao salvar', errorMessage)
      }
    }
  })

  // Função para formatar CNPJ
  const formatCNPJ = (value: string) => {
    const cleaned = value.replace(/\D/g, '')
    const match = cleaned.match(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/)
    if (match) {
      return `${match[1]}.${match[2]}.${match[3]}/${match[4]}-${match[5]}`
    }
    return value
  }

  // Função para formatar telefone
  const formatPhone = (value: string) => {
    const cleaned = value.replace(/\D/g, '')
    const match = cleaned.match(/^(\d{2})(\d{4,5})(\d{4})$/)
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`
    }
    return value
  }

  // Função para formatar CEP
  const formatZipCode = (value: string) => {
    const cleaned = value.replace(/\D/g, '')
    const match = cleaned.match(/^(\d{5})(\d{3})$/)
    if (match) {
      return `${match[1]}-${match[2]}`
    }
    return value
  }

  const handleDomainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')
    setValue('domain', value)
    // Auto-populate subdomain if not editing
    if (!isEditing) {
      setValue('subdomain' as keyof CreateTenantData, value)
    }
  }

  const handleCNPJChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCNPJ(e.target.value)
    setValue('cnpj', formatted)
  }

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value)
    setValue('phone', formatted)
  }

  const handleZipCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatZipCode(e.target.value)
    setValue('address', { ...values.address, zip_code: formatted })

    // Se o CEP tem 8 dígitos, buscar automaticamente
    if (formatted.replace(/\D/g, '').length === 8) {
      searchCep(formatted)
    }
  }

  // Auto-preenchimento dos campos de endereço quando CEP for encontrado
  const handleCepSuccess = () => {
    if (cepData) {
      setValue('address', {
        ...values.address,
        street: cepData.logradouro,
        city: cepData.localidade,
        state: cepData.uf,
        zip_code: cepData.cep
      })
    }
  }

  // Executar auto-preenchimento quando CEP for encontrado
  React.useEffect(() => {
    if (cepData && !cepError) {
      handleCepSuccess()
    }
  }, [cepData, cepError])

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Informações Básicas */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <Building className="h-5 w-5 mr-2" />
          Informações Básicas
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Nome da Loja *"
            placeholder="Ex: Concessionária ABC"
            leftIcon={<Building className="h-4 w-4" />}
            {...getFieldProps('name')}
          />

          <Input
            label="Email *"
            type="email"
            placeholder="admin@concessionaria.com"
            leftIcon={<Mail className="h-4 w-4" />}
            {...getFieldProps('email')}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Domínio *"
            placeholder="concessionaria-abc"
            leftIcon={<Globe className="h-4 w-4" />}
            helpText="Usado para criar o subdomínio. Apenas letras minúsculas, números e hífens."
            onChange={handleDomainChange}
            value={values.domain || ''}
            error={errors.domain}
          />

          {!isEditing && (
            <Input
              label="Subdomínio *"
              placeholder="concessionaria-abc"
              leftIcon={<Globe className="h-4 w-4" />}
              helpText="Subdomínio único para a loja"
              {...getFieldProps('subdomain')}
            />
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Plano * <CreditCard className="h-4 w-4 inline ml-1" />
            </label>
            <select
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              {...getFieldProps('plan')}
            >
              <option value="basic">Básico</option>
              <option value="premium">Premium</option>
              <option value="enterprise">Enterprise</option>
            </select>
            {errors.plan && (
              <p className="mt-1 text-sm text-red-600">{errors.plan}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descrição
            </label>
            <textarea
              placeholder="Descrição opcional da loja"
              rows={3}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              {...getFieldProps('description')}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* Informações do Administrador */}
      {!isEditing && (
        <div className="border-t pt-6">
          <h3 className="text-lg font-medium text-gray-900 flex items-center mb-4">
            <Shield className="h-5 w-5 mr-2" />
            Administrador da Loja
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Nome do Administrador *"
              placeholder="João Silva"
              leftIcon={<User className="h-4 w-4" />}
              {...getFieldProps('admin_name')}
            />

            <Input
              label="Email do Administrador *"
              type="email"
              placeholder="joao@concessionaria.com"
              leftIcon={<Mail className="h-4 w-4" />}
              {...getFieldProps('admin_email')}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Senha *"
              type="password"
              placeholder="••••••••"
              leftIcon={<Shield className="h-4 w-4" />}
              {...getFieldProps('admin_password')}
            />

            <Input
              label="Confirmar Senha *"
              type="password"
              placeholder="••••••••"
              leftIcon={<Shield className="h-4 w-4" />}
              {...getFieldProps('admin_password_confirmation')}
            />
          </div>
        </div>
      )}

      {/* Informações Avançadas */}
      <div className="border-t pt-6">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-500"
        >
          <FileText className="h-4 w-4 mr-1" />
          {showAdvanced ? 'Ocultar' : 'Mostrar'} informações avançadas
        </button>

        {showAdvanced && (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Telefone"
                placeholder="(11) 99999-9999"
                leftIcon={<Phone className="h-4 w-4" />}
                onChange={handlePhoneChange}
                value={values.phone || ''}
                error={errors.phone}
              />

              <Input
                label="CNPJ"
                placeholder="00.000.000/0000-00"
                leftIcon={<FileText className="h-4 w-4" />}
                onChange={handleCNPJChange}
                value={values.cnpj || ''}
                error={errors.cnpj}
              />
            </div>

            {/* Endereço */}
            <div className="space-y-4">
              <h4 className="text-md font-medium text-gray-900 flex items-center">
                <MapPin className="h-4 w-4 mr-2" />
                Endereço
              </h4>

              {/* Campo CEP com busca automática */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    CEP *
                  </label>
                  <div className="relative">
                    <Input
                      placeholder="00000-000"
                      onChange={handleZipCodeChange}
                      value={values.address?.zip_code || ''}
                      error={errors['address.zip_code']}
                      leftIcon={<Search className="h-4 w-4" />}
                    />
                    {cepLoading && (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                      </div>
                    )}
                  </div>
                  {cepError && (
                    <p className="mt-1 text-sm text-red-600">{cepError}</p>
                  )}
                  {cepData && (
                    <p className="mt-1 text-sm text-green-600">
                      ✓ Endereço encontrado: {cepData.logradouro}, {cepData.localidade} - {cepData.uf}
                    </p>
                  )}
                </div>

                <Input
                  label="Rua"
                  placeholder="Rua das Flores, 123"
                  value={values.address?.street || ''}
                  onChange={(e) => setValue('address', { ...values.address, street: e.target.value })}
                  error={errors['address.street']}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Cidade"
                  placeholder="São Paulo"
                  value={values.address?.city || ''}
                  onChange={(e) => setValue('address', { ...values.address, city: e.target.value })}
                  error={errors['address.city']}
                />

                <Input
                  label="Estado"
                  placeholder="SP"
                  maxLength={2}
                  value={values.address?.state || ''}
                  onChange={(e) => setValue('address', { ...values.address, state: e.target.value.toUpperCase() })}
                  error={errors['address.state']}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Botões */}
      <div className="flex justify-end space-x-3 pt-6 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          loading={isSubmitting}
        >
          {isEditing ? 'Atualizar Tenant' : 'Criar Tenant'}
        </Button>
      </div>
    </form>
  )
}
