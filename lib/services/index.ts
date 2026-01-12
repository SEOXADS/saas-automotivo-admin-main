// Exportar o serviço principal da API
export { default as apiService } from './apiService';
export { ApiService } from './apiService';

// Exportar tipos relacionados
export type {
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
