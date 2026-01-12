import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import {
  ApiResponse,
  PaginatedResponse,
  ErrorResponse,
  User,
  UserCreateData,
  UserUpdateData,
  Tenant,
  TenantCreateData,
  TenantUpdateData,
  Vehicle,
  VehicleCreateData,
  VehicleUpdateData,
  Lead,
  Brand,
  Model,
  AuthConfig,
  SiteConfig,
  SystemMessage,
  VehicleFilters,
  LeadFilters,
  DashboardStats,
  TenantStats,
  FileUploadResponse,
  LoginResponse,
  RefreshTokenResponse,
  SystemStats,
  StorageCleanupResult
} from '../../types/api';

// Configuração base do axios
class ApiService {
  private api: AxiosInstance;
  private baseURL: string;

  constructor() {
    this.baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

    this.api = axios.create({
      baseURL: this.baseURL,
      timeout: parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || '30000'),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Interceptor para adicionar token de autenticação
    this.api.interceptors.request.use(
      (config) => {
        const token = this.getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
          console.log('🔑 Token adicionado ao header:', token.substring(0, 20) + '...');
        } else {
          console.log('⚠️ Nenhum token encontrado para a requisição');
        }
        return config;
      },
      (error) => {
        console.error('❌ Erro no interceptor de request:', error);
        return Promise.reject(error);
      }
    );

    // Interceptor para tratamento de erros
    this.api.interceptors.response.use(
      (response) => {
        console.log('✅ Resposta da API:', response.status, response.config.url);
        return response;
      },
      (error: AxiosError<ErrorResponse>) => {
        console.error('❌ Erro na resposta da API:', {
          status: error.response?.status,
          url: error.config?.url,
          message: error.message,
          data: error.response?.data
        });

        if (error.response?.status === 401) {
          console.log('🚫 Erro 401 - Token inválido ou expirado');
          this.handleUnauthorized();
        }
        return Promise.reject(this.formatError(error));
      }
    );
  }

  // Métodos de autenticação
  private getAuthToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('super_admin_token');
    }
    return null;
  }

  private setAuthToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('super_admin_token', token);
    }
  }

  private removeAuthToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('super_admin_token');
    }
  }

  private handleUnauthorized(): void {
    this.removeAuthToken();
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  }

  private formatError(error: AxiosError<ErrorResponse>): ErrorResponse {
    if (error.response?.data) {
      return {
        error: error.response.data.error || 'Erro na requisição',
        message: error.response.data.message,
        messages: error.response.data.messages,
        status: error.response.status || 500,
      };
    }
    return {
      error: 'Erro de conexão',
      message: error.message,
      status: 0,
    };
  }

  // Método genérico para requisições
  private async request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
    url: string,
    data?: unknown,
    config?: Record<string, unknown>
  ): Promise<ApiResponse<T>> {
    try {
      const response: AxiosResponse<ApiResponse<T>> = await this.api.request({
        method,
        url,
        data,
        ...(config as Record<string, unknown>),
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // ===== ENDPOINTS DE AUTENTICAÇÃO =====

  // Super Admin Login
  async superAdminLogin(email: string, password: string): Promise<LoginResponse> {
    const response = await this.api.post<LoginResponse>('/api/super-admin/login', { email, password });
    if (response.data.access_token) {
      this.setAuthToken(response.data.access_token);
    }
    return response.data;
  }

  // Super Admin Logout
  async superAdminLogout(): Promise<ApiResponse<unknown>> {
    const response = await this.request('POST', '/api/super-admin/logout');
    this.removeAuthToken();
    return response;
  }

  // Super Admin Me (perfil do usuário)
  async superAdminMe(): Promise<User> {
    const response = await this.api.get<{ user: User; system_stats: SystemStats }>('/api/super-admin/me');
    return response.data.user;
  }

  // Super Admin Refresh Token
  async superAdminRefresh(): Promise<RefreshTokenResponse> {
    const response = await this.api.post<RefreshTokenResponse>('/api/super-admin/refresh');
    if (response.data.access_token) {
      this.setAuthToken(response.data.access_token);
    }
    return response.data;
  }

  // ===== ENDPOINTS DE TENANTS (LOJAS) =====

  // Listar todos os tenants
  async getTenants(page: number = 1, search?: string): Promise<PaginatedResponse<Tenant>> {
    const params = new URLSearchParams();
    if (page > 1) params.append('page', page.toString());
    if (search) params.append('search', search);

    const url = `/api/super-admin/tenants${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await this.api.get<PaginatedResponse<Tenant>>(url);
    return response.data;
  }

  // Obter tenant específico
  async getTenant(id: number): Promise<ApiResponse<Tenant>> {
    return this.request<Tenant>('GET', `/api/super-admin/tenants/${id}`);
  }

  // Criar novo tenant
  async createTenant(tenantData: TenantCreateData): Promise<ApiResponse<Tenant>> {
    return this.request<Tenant>('POST', '/api/super-admin/tenants', tenantData);
  }

  // Atualizar tenant
  async updateTenant(id: number, tenantData: TenantUpdateData): Promise<ApiResponse<Tenant>> {
    return this.request<Tenant>('PUT', `/api/super-admin/tenants/${id}`, tenantData);
  }

  // Ativar tenant
  async activateTenant(id: number): Promise<ApiResponse<Tenant>> {
    return this.request<Tenant>('POST', `/api/super-admin/tenants/${id}/activate`);
  }

  // Desativar tenant
  async deactivateTenant(id: number): Promise<ApiResponse<Tenant>> {
    return this.request<Tenant>('POST', `/api/super-admin/tenants/${id}/deactivate`);
  }

  // Estatísticas do tenant
  async getTenantStats(id: number): Promise<ApiResponse<TenantStats>> {
    return this.request<TenantStats>('GET', `/api/super-admin/tenants/${id}/stats`);
  }

  // ===== ENDPOINTS DE USUÁRIOS =====

  // Listar usuários de um tenant específico
  async getTenantUsers(tenantId: number, page: number = 1, search?: string): Promise<PaginatedResponse<User>> {
    const params = new URLSearchParams();
    if (page > 1) params.append('page', page.toString());
    if (search) params.append('search', search);

    const url = `/api/super-admin/tenants/${tenantId}/users${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await this.request<PaginatedResponse<User>>('GET', url);
    return response.data;
  }

  // Listar todos os usuários
  async getUsers(page: number = 1, search?: string): Promise<PaginatedResponse<User>> {
    const params = new URLSearchParams();
    if (page > 1) params.append('page', page.toString());
    if (search) params.append('search', search);

    const url = `/api/users${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await this.api.get<PaginatedResponse<User>>(url);
    return response.data;
  }

  // Obter usuário específico
  async getUser(id: number): Promise<ApiResponse<User>> {
    return this.request<User>('GET', `/api/users/${id}`);
  }

  // Criar novo usuário
  async createUser(userData: UserCreateData): Promise<ApiResponse<User>> {
    return this.request<User>('POST', '/api/users', userData);
  }

  // Atualizar usuário
  async updateUser(id: number, userData: UserUpdateData): Promise<ApiResponse<User>> {
    return this.request<User>('PUT', `/api/users/${id}`, userData);
  }

  // Ativar usuário
  async activateUser(id: number): Promise<ApiResponse<User>> {
    return this.request<User>('POST', `/api/users/${id}/activate`);
  }

  // Desativar usuário
  async deactivateUser(id: number): Promise<ApiResponse<User>> {
    return this.request<User>('POST', `/api/users/${id}/deactivate`);
  }

  // ===== ENDPOINTS DE VEÍCULOS =====

  // Listar veículos
  async getVehicles(page: number = 1, search?: string, filters?: VehicleFilters): Promise<PaginatedResponse<Vehicle>> {
    const params = new URLSearchParams();
    if (page > 1) params.append('page', page.toString());
    if (search) params.append('search', search);
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString());
        }
      });
    }

    const url = `/api/vehicles${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await this.request<PaginatedResponse<Vehicle>>('GET', url);
    return response.data;
  }

  // Obter veículo específico
  async getVehicle(id: number): Promise<ApiResponse<Vehicle>> {
    return this.request<Vehicle>('GET', `/api/vehicles/${id}`);
  }

  // Criar veículo
  async createVehicle(vehicleData: VehicleCreateData): Promise<ApiResponse<Vehicle>> {
    return this.request<Vehicle>('POST', '/api/vehicles', vehicleData);
  }

  // Atualizar veículo
  async updateVehicle(id: number, vehicleData: VehicleUpdateData): Promise<ApiResponse<Vehicle>> {
    return this.request<Vehicle>('PUT', `/api/vehicles/${id}`, vehicleData);
  }

  // Deletar veículo
  async deleteVehicle(id: number): Promise<ApiResponse<unknown>> {
    return this.request('DELETE', `/api/vehicles/${id}`);
  }

  // ===== ENDPOINTS DE LEADS =====

  // Listar leads
  async getLeads(page: number = 1, search?: string, filters?: LeadFilters): Promise<PaginatedResponse<Lead>> {
    const params = new URLSearchParams();
    if (page > 1) params.append('page', page.toString());
    if (search) params.append('search', search);
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString());
        }
      });
    }

    const url = `/api/leads${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await this.request<PaginatedResponse<Lead>>('GET', url);
    return response.data;
  }

  // Dashboard de leads
  async getLeadsDashboard(): Promise<ApiResponse<DashboardStats>> {
    return this.request<DashboardStats>('GET', '/api/leads/dashboard');
  }

  // Obter lead específico
  async getLead(id: number): Promise<ApiResponse<Lead>> {
    return this.request<Lead>('GET', `/api/leads/${id}`);
  }

  // Atribuir lead
  async assignLead(id: number, assignData: { assigned_to: number }): Promise<ApiResponse<Lead>> {
    return this.request<Lead>('POST', `/api/leads/${id}/assign`, assignData);
  }

  // Atualizar status do lead
  async updateLeadStatus(id: number, statusData: { status: string }): Promise<ApiResponse<Lead>> {
    return this.request<Lead>('POST', `/api/leads/${id}/status`, statusData);
  }

  // ===== ENDPOINTS DE MARCAS =====

  // Listar marcas
  async getBrands(): Promise<ApiResponse<Brand[]>> {
    return this.request<Brand[]>('GET', '/api/brands');
  }

  // Obter marca específica
  async getBrand(id: number): Promise<ApiResponse<Brand>> {
    return this.request<Brand>('GET', `/api/brands/${id}`);
  }

  // Modelos de uma marca
  async getBrandModels(brandId: number): Promise<ApiResponse<Model[]>> {
    return this.request<Model[]>('GET', `/api/brands/${brandId}/models`);
  }

  // ===== ENDPOINTS DE CONFIGURAÇÕES =====

  // Obter todas as configurações
  async getAllSiteConfig(): Promise<ApiResponse<SiteConfig>> {
    return this.request<SiteConfig>('GET', '/api/site-config/all');
  }

  // Configurações de autenticação
  async getAuthConfig(): Promise<ApiResponse<AuthConfig>> {
    return this.request<AuthConfig>('GET', '/api/site-config/auth');
  }

  // Atualizar configurações de autenticação
  async updateAuthConfig(configData: Partial<AuthConfig>): Promise<ApiResponse<AuthConfig>> {
    return this.request<AuthConfig>('POST', '/api/site-config/auth', configData);
  }

  // ===== ENDPOINTS DE SISTEMA =====

  // Mensagens do sistema
  async getSystemMessages(): Promise<ApiResponse<SystemMessage[]>> {
    return this.request<SystemMessage[]>('GET', '/api/system-messages');
  }

  // Obter mensagem específica
  async getSystemMessage(id: number): Promise<ApiResponse<SystemMessage>> {
    return this.request<SystemMessage>('GET', `/api/system-messages/${id}`);
  }

  // ===== ENDPOINTS DE MANUTENÇÃO =====

  // Limpar cache
  async clearCache(): Promise<ApiResponse<unknown>> {
    return this.request('POST', '/api/super-admin/other-config/clear-cache');
  }

  // Informações de storage
  async getStorageInfo(): Promise<ApiResponse<SystemStats>> {
    return this.request<SystemStats>('GET', '/api/super-admin/other-config/storage-info');
  }

  // Limpeza de storage
  async cleanupStorage(): Promise<ApiResponse<StorageCleanupResult>> {
    return this.request<StorageCleanupResult>('POST', '/api/super-admin/other-config/storage-cleanup');
  }

  // ===== MÉTODOS UTILITÁRIOS =====

  // Verificar se está autenticado
  isAuthenticated(): boolean {
    return !!this.getAuthToken();
  }

  // Obter token atual
  getCurrentToken(): string | null {
    return this.getAuthToken();
  }

  // Fazer logout manual
  logout(): void {
    this.removeAuthToken();
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  }

  // Fazer upload de arquivo
  async uploadFile(file: File, endpoint: string, additionalData?: Record<string, string>): Promise<ApiResponse<FileUploadResponse>> {
    const formData = new FormData();
    formData.append('file', file);

    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, value);
      });
    }

    try {
      const response = await this.api.post(endpoint, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

// Instância única do serviço
const apiService = new ApiService();

export default apiService;
export { ApiService };
