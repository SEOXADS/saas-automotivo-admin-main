import axios from 'axios'
import type {
  SuperAdminLoginData,
  SuperAdminLoginResponse,
  Tenant,
  CreateTenantData,
  UpdateTenantData,
  SystemStats,
  TenantAnalytics,
  ApiResponse,
  PaginatedResponse,
  User,
  CreateUserData,
  UpdateUserData,
  Lead,
  CreateLeadData,
  UpdateLeadData,
  LeadDashboard,
  Vehicle,
  CreateVehicleData,
  UpdateVehicleData,
  Brand,
  VehicleFilters
} from '../types'

// Configuração base da API
// IMPORTANTE: Este admin se conecta APENAS à API backend
// Não há conexão direta com o banco de dados MySQL
const api = axios.create({
  // Prefer NEXT_PUBLIC_API_URL; fallback para NEXT_PUBLIC_API_BASE_URL e localhost
  baseURL: process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000',
  timeout: parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || '30000'),
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

// Interceptor para adicionar token de autenticação
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('super_admin_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    const tenantSubdomain = localStorage.getItem('active_tenant_subdomain')
    if (tenantSubdomain) {
      config.headers['x-tenant-subdomain'] = tenantSubdomain
    }
  }
  return config
})

// Interceptor para tratar erros de resposta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado ou inválido
      if (typeof window !== 'undefined') {
        localStorage.removeItem('super_admin_token')
        localStorage.removeItem('super_admin_user')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// Auth endpoints
export const authApi = {
  login: async (credentials: SuperAdminLoginData): Promise<SuperAdminLoginResponse> => {
    const response = await api.post('/api/super-admin/login', credentials)
    return response.data
  },

  logout: async (): Promise<void> => {
    await api.post('/api/super-admin/logout')
  },

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  me: async (): Promise<ApiResponse<any>> => {
    const response = await api.get('/api/super-admin/me')
    return response.data
  },

  refresh: async (): Promise<SuperAdminLoginResponse> => {
    const response = await api.post('/api/super-admin/refresh')
    return response.data
  },

  getDashboard: async (): Promise<ApiResponse<SystemStats>> => {
    const response = await api.get('/api/super-admin/dashboard')
    return response.data
  },
}

// Tenant Management endpoints
export const tenantApi = {
  getAll: async (page: number = 1, search?: string): Promise<PaginatedResponse<Tenant>> => {
    const params = new URLSearchParams()
    params.append('page', page.toString())
    if (search) params.append('search', search)

    const response = await api.get(`/api/super-admin/tenants?${params}`)
    return response.data
  },

  getById: async (id: number): Promise<ApiResponse<Tenant>> => {
    const response = await api.get(`/api/super-admin/tenants/${id}`)
    return response.data
  },

  create: async (data: CreateTenantData): Promise<ApiResponse<Tenant>> => {
    const response = await api.post('/api/super-admin/tenants', data)
    return response.data
  },

  update: async (id: number, data: UpdateTenantData): Promise<ApiResponse<Tenant>> => {
    const response = await api.put(`/api/super-admin/tenants/${id}`, data)
    return response.data
  },

  delete: async (id: number): Promise<ApiResponse<void>> => {
    const response = await api.delete(`/api/super-admin/tenants/${id}`)
    return response.data
  },

  suspend: async (id: number): Promise<ApiResponse<Tenant>> => {
    const response = await api.post(`/api/super-admin/tenants/${id}/deactivate`)
    return response.data
  },

  activate: async (id: number): Promise<ApiResponse<Tenant>> => {
    const response = await api.post(`/api/super-admin/tenants/${id}/activate`)
    return response.data
  },

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getUsers: async (tenantId: number, page: number = 1): Promise<PaginatedResponse<any>> => {
    const response = await api.get(`/api/super-admin/tenants/${tenantId}/users?page=${page}`)
    return response.data
  },

  getTenantAnalytics: async (tenantId: number): Promise<ApiResponse<TenantAnalytics>> => {
    const response = await api.get(`/api/super-admin/tenants/${tenantId}/analytics`)
    return response.data
  },
}

// System Analytics endpoints
export const analyticsApi = {
  getSystemStats: async (): Promise<ApiResponse<SystemStats>> => {
    const response = await api.get('/api/super-admin/analytics/system-stats')
    return response.data
  },

  getTenantsAnalytics: async (): Promise<ApiResponse<TenantAnalytics[]>> => {
    const response = await api.get('/api/super-admin/analytics/tenants')
    return response.data
  },

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getRevenueData: async (period: 'week' | 'month' | 'year' = 'month'): Promise<ApiResponse<any>> => {
    const response = await api.get(`/api/super-admin/analytics/revenue?period=${period}`)
    return response.data
  },

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getGrowthData: async (period: 'week' | 'month' | 'year' = 'month'): Promise<ApiResponse<any>> => {
    const response = await api.get(`/api/super-admin/analytics/growth?period=${period}`)
    return response.data
  },
}

// Utility functions
export const downloadReport = async (type: 'tenants' | 'users' | 'revenue', format: 'pdf' | 'csv' = 'pdf'): Promise<Blob> => {
  const response = await api.get(`/api/super-admin/reports/${type}?format=${format}`, {
    responseType: 'blob'
  })
  return response.data
}

export const uploadTenantLogo = async (tenantId: number, file: File): Promise<ApiResponse<string>> => {
  const formData = new FormData()
  formData.append('logo', file)

  const response = await api.post(`/api/super-admin/tenants/${tenantId}/logo`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
  return response.data
}

// User Management endpoints
export const userApi = {
  getAll: async (page: number = 1, search?: string, tenantId?: number): Promise<PaginatedResponse<User>> => {
    if (!tenantId) {
      throw new Error('tenantId é obrigatório para buscar usuários')
    }

    const params = new URLSearchParams()
    params.append('page', page.toString())
    if (search) params.append('search', search)

    const response = await api.get(`/api/super-admin/tenants/${tenantId}/users?${params}`)
    return response.data
  },

  getById: async (tenantId: number, userId: number): Promise<ApiResponse<User>> => {
    const response = await api.get(`/api/super-admin/tenants/${tenantId}/users/${userId}`)
    return response.data
  },

  create: async (data: CreateUserData & { tenant_subdomain: string }): Promise<ApiResponse<User>> => {
    // Encontrar o tenant pelo subdomain para obter o ID
    const tenantResponse = await api.get('/api/super-admin/tenants')
    const tenants = tenantResponse.data.data || []
    const tenant = tenants.find((t: { id: number; subdomain: string }) => t.subdomain === data.tenant_subdomain)

    if (!tenant) {
      throw new Error('Tenant não encontrado')
    }

    const response = await api.post(`/api/super-admin/tenants/${tenant.id}/users`, data)
    return response.data
  },

  update: async (tenantId: number, userId: number, data: UpdateUserData): Promise<ApiResponse<User>> => {
    const response = await api.put(`/api/super-admin/tenants/${tenantId}/users/${userId}`, data)
    return response.data
  },

  delete: async (tenantId: number, userId: number): Promise<ApiResponse<void>> => {
    const response = await api.delete(`/api/super-admin/tenants/${tenantId}/users/${userId}`)
    return response.data
  },

  activate: async (tenantId: number, userId: number): Promise<ApiResponse<User>> => {
    const response = await api.post(`/api/super-admin/tenants/${tenantId}/users/${userId}/activate`)
    return response.data
  },

  deactivate: async (tenantId: number, userId: number): Promise<ApiResponse<User>> => {
    const response = await api.post(`/api/super-admin/tenants/${tenantId}/users/${userId}/deactivate`)
    return response.data
  },
}

// Lead Management endpoints
export const leadApi = {
  getAll: async (page: number = 1, filters?: {
    status?: string
    source?: string
    assigned_to?: number
  }): Promise<PaginatedResponse<Lead>> => {
    const params = new URLSearchParams()
    params.append('page', page.toString())
    if (filters?.status) params.append('status', filters.status)
    if (filters?.source) params.append('source', filters.source)
    if (filters?.assigned_to) params.append('assigned_to', filters.assigned_to.toString())

    const response = await api.get(`/api/leads?${params}`)
    return response.data
  },

  getById: async (id: number): Promise<ApiResponse<Lead>> => {
    const response = await api.get(`/api/leads/${id}`)
    return response.data
  },

  create: async (data: CreateLeadData): Promise<ApiResponse<Lead>> => {
    const response = await api.post('/api/leads', data)
    return response.data
  },

  update: async (id: number, data: UpdateLeadData): Promise<ApiResponse<Lead>> => {
    const response = await api.put(`/api/leads/${id}`, data)
    return response.data
  },

  delete: async (id: number): Promise<ApiResponse<void>> => {
    const response = await api.delete(`/api/leads/${id}`)
    return response.data
  },

  updateStatus: async (id: number, status: string): Promise<ApiResponse<Lead>> => {
    const response = await api.post(`/api/leads/${id}/status`, { status })
    return response.data
  },

  assign: async (id: number, assigned_to: number): Promise<ApiResponse<Lead>> => {
    const response = await api.post(`/api/leads/${id}/assign`, { assigned_to })
    return response.data
  },

  getDashboard: async (): Promise<ApiResponse<LeadDashboard>> => {
    const response = await api.get('/api/leads/dashboard')
    return response.data
  },
}

// Vehicle Management endpoints
export const vehicleApi = {
  getAll: async (page: number = 1, filters?: {
    search?: string
    brand_id?: number
    model_id?: number
    status?: string
    min_price?: number
    max_price?: number
    min_year?: number
    max_year?: number
  }): Promise<PaginatedResponse<Vehicle>> => {
    const params = new URLSearchParams()
    params.append('page', page.toString())
    if (filters?.search) params.append('search', filters.search)
    if (filters?.brand_id) params.append('brand_id', filters.brand_id.toString())
    if (filters?.model_id) params.append('model_id', filters.model_id.toString())
    if (filters?.status) params.append('status', filters.status)
    if (filters?.min_price) params.append('min_price', filters.min_price.toString())
    if (filters?.max_price) params.append('max_price', filters.max_price.toString())
    if (filters?.min_year) params.append('min_year', filters.min_year.toString())
    if (filters?.max_year) params.append('max_year', filters.max_year.toString())

    const response = await api.get(`/api/vehicles?${params}`)
    return response.data
  },

  getById: async (id: number): Promise<ApiResponse<Vehicle>> => {
    const response = await api.get(`/api/vehicles/${id}`)
    return response.data
  },

  create: async (data: CreateVehicleData): Promise<ApiResponse<Vehicle>> => {
    const response = await api.post('/api/vehicles', data)
    return response.data
  },

  update: async (id: number, data: UpdateVehicleData): Promise<ApiResponse<Vehicle>> => {
    const response = await api.put(`/api/vehicles/${id}`, data)
    return response.data
  },

  delete: async (id: number): Promise<ApiResponse<void>> => {
    const response = await api.delete(`/api/vehicles/${id}`)
    return response.data
  },

  getFilters: async (): Promise<ApiResponse<VehicleFilters>> => {
    const response = await api.get('/api/vehicles/filters')
    return response.data
  },
}

// Brand Management endpoints
export const brandApi = {
  getAll: async (): Promise<ApiResponse<Brand[]>> => {
    const response = await api.get('/api/brands')
    return response.data
  },

  getById: async (id: number): Promise<ApiResponse<Brand>> => {
    const response = await api.get(`/api/brands/${id}`)
    return response.data
  },

  create: async (data: FormData): Promise<ApiResponse<Brand>> => {
    const response = await api.post('/api/brands', data, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  },

  update: async (id: number, data: FormData): Promise<ApiResponse<Brand>> => {
    const response = await api.put(`/api/brands/${id}`, data, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  },

  delete: async (id: number): Promise<ApiResponse<void>> => {
    const response = await api.delete(`/api/brands/${id}`)
    return response.data
  },
}

// System Settings endpoints
export const systemSettingsApi = {
  // Configurações Gerais
  getGeneral: async (): Promise<ApiResponse<any>> => {
    const response = await api.get('/api/super-admin/settings/general')
    return response.data
  },

  saveGeneral: async (data: any): Promise<ApiResponse<any>> => {
    const response = await api.post('/api/super-admin/settings/general', data)
    return response.data
  },

  // Configurações de Segurança
  getSecurity: async (): Promise<ApiResponse<any>> => {
    const response = await api.get('/api/super-admin/settings/security')
    return response.data
  },

  saveSecurity: async (data: any): Promise<ApiResponse<any>> => {
    const response = await api.post('/api/super-admin/settings/security', data)
    return response.data
  },

  // Configurações de Banco de Dados
  getDatabase: async (): Promise<ApiResponse<any>> => {
    const response = await api.get('/api/super-admin/settings/database')
    return response.data
  },

  saveDatabase: async (data: any): Promise<ApiResponse<any>> => {
    const response = await api.post('/api/super-admin/settings/database', data)
    return response.data
  },

  // Configurações de Notificações
  getNotifications: async (): Promise<ApiResponse<any>> => {
    const response = await api.get('/api/super-admin/settings/notifications')
    return response.data
  },

  saveNotifications: async (data: any): Promise<ApiResponse<any>> => {
    const response = await api.post('/api/super-admin/settings/notifications', data)
    return response.data
  },
}

export default api
