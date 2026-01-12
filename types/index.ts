// Super Admin Auth Types
export interface SuperAdmin {
  id: number
  name: string
  email: string
  role: 'super_admin'
  created_at: string
  updated_at: string
}

export interface SuperAdminLoginData {
  email: string
  password: string
}

export interface SuperAdminLoginResponse {
  access_token: string
  token_type: string
  expires_in: number
  user: SuperAdmin
}

// Tenant Management Types
export interface Tenant {
  id: number
  name: string
  email: string
  domain: string
  subdomain: string
  plan: 'basic' | 'premium' | 'enterprise'
  status: 'active' | 'inactive' | 'suspended' | 'pending'
  created_at: string
  updated_at: string
  user_count?: number
  users_count?: number
  vehicle_count?: number
  storage_used?: number
  last_activity?: string
  monthly_revenue?: number
  description?: string
  phone?: string
  cnpj?: string
  address?: {
    street?: string
    city?: string
    state?: string
    zip_code?: string
  }
}

export interface TenantUser {
  id: number
  name: string
  email: string
  role: 'admin' | 'user'
  tenant_id: number
  last_login?: string
  created_at: string
  updated_at: string
}

export interface CreateTenantData {
  name: string
  subdomain: string
  email: string
  phone?: string
  plan: string
  admin_name: string
  admin_email: string
  admin_password: string
}

export interface UpdateTenantData {
  name?: string
  plan?: 'basic' | 'premium' | 'enterprise'
  status?: 'active' | 'inactive' | 'suspended'
}

// Analytics Types
export interface SystemStats {
  total_tenants: number
  active_tenants: number
  total_users: number
  total_vehicles: number
  total_leads: number
  revenue_monthly: number
  growth_rate: number
}

export interface TenantAnalytics {
  tenant_id: number
  tenant_name: string
  users_count: number
  vehicles_count: number
  leads_count: number
  storage_used: number
  plan: string
  monthly_revenue: number
  last_activity: string
}

// Component Props Types
export interface DashboardCardProps {
  title: string
  value: string | number
  change?: {
    value: number
    type: 'increase' | 'decrease'
  }
  icon?: unknown
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'accent'
}

export interface TenantCardProps {
  tenant: Tenant
  onEdit: (tenant: Tenant) => void
  onDelete: (tenantId: number) => void
  onSuspend: (tenantId: number) => void
  onActivate: (tenantId: number) => void
}

// API Response Types
export interface ApiResponse<T> {
  data: T
  message?: string
  errors?: Record<string, string[]>
}

export interface PaginatedResponse<T> {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number
  to: number
}

// User Management Types
export interface User {
  id: number
  name: string
  email: string
  role: 'admin' | 'manager' | 'salesperson' | 'user'
  tenant_id: number
  is_active: boolean
  last_login?: string
  created_at: string
  updated_at: string
}

export interface CreateUserData {
  name: string
  email: string
  password: string
  password_confirmation: string
  role: 'admin' | 'manager' | 'salesperson' | 'user'
  tenant_subdomain: string
}

export interface UpdateUserData {
  name?: string
  email?: string
  role?: 'admin' | 'manager' | 'salesperson' | 'user'
}

// Lead Management Types
export interface Lead {
  id: number
  name: string
  email: string
  phone: string
  message?: string
  vehicle_id?: number
  source: 'site' | 'whatsapp' | 'facebook' | 'instagram' | 'google' | 'outro'
  status: 'new' | 'contacted' | 'qualified' | 'negotiating' | 'closed_won' | 'closed_lost'
  assigned_to?: number
  notes?: string
  created_at: string
  updated_at: string
  vehicle?: Vehicle
  assigned_user?: User
}

export interface CreateLeadData {
  name: string
  email: string
  phone: string
  message?: string
  vehicle_id?: number
  source: string
  assigned_to?: number
}

export interface UpdateLeadData {
  name?: string
  email?: string
  phone?: string
  message?: string
  status?: string
  assigned_to?: number
  notes?: string
}

export interface LeadDashboard {
  total_leads: number
  new_leads: number
  contacted_leads: number
  qualified_leads: number
  closed_won: number
  closed_lost: number
  conversion_rate: number
  leads_by_source: Record<string, number>
  recent_leads: Lead[]
}

// Vehicle Management Types
export interface Brand {
  id: number
  name: string
  logo?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface VehicleModel {
  id: number
  name: string
  brand_id: number
  brand?: Brand
  created_at: string
  updated_at: string
}

export interface Vehicle {
  id: number
  brand_id: number
  model_id: number
  title: string
  version?: string
  year: number
  model_year: number
  color: string
  fuel_type: string
  transmission: string
  doors: number
  mileage: number
  price: number
  description?: string
  status: 'available' | 'sold' | 'reserved' | 'maintenance'
  images?: string[]
  created_at: string
  updated_at: string
  brand?: Brand
  model?: VehicleModel
}

export interface CreateVehicleData {
  brand_id: number
  model_id: number
  title: string
  version?: string
  year: number
  model_year: number
  color: string
  fuel_type: string
  transmission: string
  doors: number
  mileage: number
  price: number
  description?: string
}

export interface UpdateVehicleData {
  title?: string
  price?: number
  description?: string
  status?: 'available' | 'sold' | 'reserved' | 'maintenance'
}

export interface VehicleFilters {
  brands: Brand[]
  models: VehicleModel[]
  years: number[]
  fuel_types: string[]
  transmissions: string[]
  price_range: {
    min: number
    max: number
  }
}
