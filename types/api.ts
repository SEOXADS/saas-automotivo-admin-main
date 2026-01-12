// Tipos base para a API
export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
  status: 'success' | 'error';
}

export interface PaginatedResponse<T = unknown> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}

export interface ErrorResponse {
  error: string;
  message?: string;
  messages?: Record<string, string[]>;
  status: number;
}

// Tipos de usuário
export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  permissions: string[];
  last_login_at: string;
  settings: UserSettings;
  tenant_id?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface UserSettings {
  theme: string;
  language: string;
  timezone: string;
  notifications: {
    email: boolean;
    system: boolean;
    tenant_alerts: boolean;
  };
}

export interface UserCreateData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  role: string;
  tenant_id?: number;
}

export interface UserUpdateData {
  name?: string;
  email?: string;
  role?: string;
  tenant_id?: number;
  is_active?: boolean;
}

// Tipos de tenant (loja)
export interface Tenant {
  id: number;
  name: string;
  subdomain: string;
  domain?: string;
  description?: string;
  plan: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TenantCreateData {
  name: string;
  subdomain: string;
  domain?: string;
  description?: string;
  plan: string;
  admin_name: string;
  admin_email: string;
  admin_password: string;
  admin_password_confirmation: string;
}

export interface TenantUpdateData {
  name?: string;
  subdomain?: string;
  domain?: string;
  description?: string;
  plan?: string;
}

// Tipos de veículo
export interface Vehicle {
  id: number;
  title: string;
  description?: string;
  price: number;
  year: number;
  mileage: number;
  brand: string;
  model: string;
  fuel_type: string;
  transmission: string;
  color: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface VehicleCreateData {
  title: string;
  description?: string;
  price: number;
  year: number;
  mileage: number;
  brand: string;
  model: string;
  fuel_type: string;
  transmission: string;
  color: string;
}

export interface VehicleUpdateData {
  title?: string;
  description?: string;
  price?: number;
  year?: number;
  mileage?: number;
  brand?: string;
  model?: string;
  fuel_type?: string;
  transmission?: string;
  color?: string;
}

// Tipos de lead
export interface Lead {
  id: number;
  name: string;
  email: string;
  phone?: string;
  message: string;
  source: string;
  status: string;
  assigned_to?: number;
  created_at: string;
  updated_at: string;
}

export interface LeadCreateData {
  name: string;
  email: string;
  phone?: string;
  message: string;
  source: string;
}

export interface LeadUpdateData {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
  source?: string;
  status?: string;
  assigned_to?: number;
}

// Tipos de marca
export interface Brand {
  id: number;
  name: string;
  logo?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Model {
  id: number;
  name: string;
  brand_id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Tipos de configuração
export interface AuthConfig {
  registration_enabled: boolean;
  email_verification_required: boolean;
  password_min_length: number;
  password_require_special_chars: boolean;
  password_require_numbers: boolean;
  password_require_uppercase: boolean;
  session_timeout: number;
  max_login_attempts: number;
  lockout_duration: number;
  two_factor_enabled: boolean;
  social_login_enabled: boolean;
  google_oauth_enabled: boolean;
  facebook_oauth_enabled: boolean;
}

export interface SiteConfig {
  company: {
    name: string;
    email: string;
    phone: string;
    address: string;
    cnpj: string;
  };
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
  maintenance: {
    enabled: boolean;
    message: string;
  };
}

// Tipos de mensagem do sistema
export interface SystemMessage {
  id: number;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'error' | 'success';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Tipos de filtros
export interface VehicleFilters {
  brand?: string;
  model?: string;
  year_min?: number;
  year_max?: number;
  price_min?: number;
  price_max?: number;
  fuel_type?: string;
  transmission?: string;
  color?: string;
}

export interface LeadFilters {
  status?: string;
  source?: string;
  assigned_to?: number;
  date_from?: string;
  date_to?: string;
}

// Tipos de dashboard
export interface DashboardStats {
  total_tenants: number;
  total_users: number;
  total_vehicles: number;
  total_leads: number;
  active_tenants: number;
  active_users: number;
  active_vehicles: number;
  active_leads: number;
}

export interface TenantStats {
  total_users: number;
  total_vehicles: number;
  total_leads: number;
  revenue: number;
  created_at: string;
}

// Tipos de upload
export interface FileUploadResponse {
  url: string;
  filename: string;
  size: number;
  mime_type: string;
}

// Tipos de paginação
export interface PaginationParams {
  page?: number;
  per_page?: number;
  search?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
}

// Tipos de resposta de erro detalhada
export interface ValidationError {
  field: string;
  message: string;
}

export interface DetailedErrorResponse extends ErrorResponse {
  validation_errors?: ValidationError[];
  trace?: string;
  file?: string;
  line?: number;
}

// Tipos de autenticação
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: User;
  system_stats: SystemStats;
}

export interface RefreshTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

// Tipos de configuração de sistema
export interface SystemConfig {
  cache_enabled: boolean;
  debug_mode: boolean;
  maintenance_mode: boolean;
  backup_enabled: boolean;
  cron_enabled: boolean;
}

// Tipos de estatísticas
export interface SystemStats {
  tenants: {
    total: number;
    active: number;
    inactive: number;
  };
  users: {
    total: number;
    active: number;
    inactive: number;
  };
  system: {
    version: string;
    environment: string;
    maintenance_mode: boolean;
  };
}

// Tipos de backup
export interface BackupInfo {
  filename: string;
  size: number;
  created_at: string;
  type: 'database' | 'system' | 'files';
}

// Tipos de cron job
export interface CronJob {
  command: string;
  schedule: string;
  last_run?: string;
  next_run: string;
  is_active: boolean;
}

// Tipos de sitemap
export interface SitemapInfo {
  url: string;
  last_modified: string;
  priority: number;
  change_frequency: string;
}

// Tipos de limpeza de storage
export interface StorageCleanupResult {
  files_removed: number;
  space_freed: number;
  errors: string[];
}

// Tipos de atualização do sistema
export interface SystemUpdateInfo {
  current_version: string;
  latest_version: string;
  update_available: boolean;
  changelog?: string;
  download_url?: string;
}

// Tipos de idiomas
export interface Language {
  code: string;
  name: string;
  native_name: string;
  is_active: boolean;
  is_default: boolean;
}

export interface Translation {
  key: string;
  value: string;
  language_code: string;
}

// Tipos de prefixos
export interface Prefix {
  id: number;
  name: string;
  value: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Tipos de plugins
export interface Plugin {
  id: string;
  name: string;
  description: string;
  version: string;
  is_active: boolean;
  settings: Record<string, unknown>;
}

export interface PluginSettings {
  plugin_id: string;
  settings: Record<string, unknown>;
}

// Tipos de configuração de AI
export interface AIConfig {
  openai_enabled: boolean;
  openai_api_key?: string;
  openai_model: string;
  max_tokens: number;
  temperature: number;
}

// Tipos de configuração de localização
export interface LocationConfig {
  timezone: string;
  date_format: string;
  time_format: string;
  currency: string;
  currency_symbol: string;
  decimal_separator: string;
  thousands_separator: string;
}
