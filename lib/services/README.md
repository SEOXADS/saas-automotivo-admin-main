# Serviço de API Centralizado

Este serviço fornece uma interface padronizada para todas as requisições da API do SaaS, baseado na documentação oficial da API.

## 🚀 Como Usar

### Importação

```typescript
import apiService from '@/lib/services/apiService';
```

### Autenticação

```typescript
// Login como Super Admin
const loginResponse = await apiService.superAdminLogin('admin@webcarros.com', 'senha123');

// Verificar se está autenticado
if (apiService.isAuthenticated()) {
  console.log('Usuário autenticado');
}

// Logout
await apiService.superAdminLogout();
```

### Gerenciamento de Tenants (Lojas)

```typescript
// Listar todos os tenants
const tenants = await apiService.getTenants(1, 'busca');

// Criar novo tenant
const newTenant = await apiService.createTenant({
  name: 'Loja Exemplo',
  subdomain: 'exemplo',
  plan: 'premium',
  admin_name: 'Admin',
  admin_email: 'admin@exemplo.com',
  admin_password: 'senha123',
  admin_password_confirmation: 'senha123'
});

// Ativar/Desativar tenant
await apiService.activateTenant(1);
await apiService.deactivateTenant(1);
```

### Gerenciamento de Usuários

```typescript
// Listar usuários de um tenant específico
const users = await apiService.getTenantUsers(1, 1, 'busca');

// Criar novo usuário
const newUser = await apiService.createUser({
  name: 'João Silva',
  email: 'joao@exemplo.com',
  password: 'senha123',
  password_confirmation: 'senha123',
  role: 'vendedor',
  tenant_id: 1
});

// Ativar/Desativar usuário
await apiService.activateUser(1);
await apiService.deactivateUser(1);
```

### Gerenciamento de Veículos

```typescript
// Listar veículos com filtros
const vehicles = await apiService.getVehicles(1, 'busca', {
  brand: 'Toyota',
  year_min: 2020,
  price_max: 50000
});

// Criar veículo
const newVehicle = await apiService.createVehicle({
  title: 'Toyota Corolla 2022',
  price: 45000,
  year: 2022,
  mileage: 15000,
  brand: 'Toyota',
  model: 'Corolla',
  fuel_type: 'Flex',
  transmission: 'Automático',
  color: 'Prata'
});
```

### Gerenciamento de Leads

```typescript
// Listar leads
const leads = await apiService.getLeads(1, 'busca', {
  status: 'novo',
  source: 'site'
});

// Atribuir lead
await apiService.assignLead(1, { assigned_to: 5 });

// Atualizar status
await apiService.updateLeadStatus(1, { status: 'em_andamento' });
```

### Configurações do Sistema

```typescript
// Obter configurações de autenticação
const authConfig = await apiService.getAuthConfig();

// Atualizar configurações
await apiService.updateAuthConfig({
  password_min_length: 8,
  two_factor_enabled: true
});
```

### Upload de Arquivos

```typescript
// Upload de arquivo
const file = new File(['conteudo'], 'documento.pdf', { type: 'application/pdf' });
const uploadResult = await apiService.uploadFile(file, '/api/upload', {
  category: 'documents',
  tenant_id: '1'
});
```

## 🔧 Características

### ✅ **Padronização**
- Todos os endpoints seguem o mesmo padrão de resposta
- Tratamento de erros consistente
- Tipagem TypeScript completa

### ✅ **Autenticação Automática**
- Token JWT é automaticamente incluído em todas as requisições
- Refresh automático do token
- Logout automático em caso de erro 401

### ✅ **Tratamento de Erros**
- Formatação consistente de erros
- Redirecionamento automático para login em caso de não autorização
- Logs detalhados para debugging

### ✅ **Paginação**
- Suporte nativo para paginação
- Filtros e busca integrados
- Parâmetros de ordenação

### ✅ **Upload de Arquivos**
- Suporte para FormData
- Headers corretos para multipart/form-data
- Dados adicionais opcionais

## 📋 Endpoints Disponíveis

### Super Admin
- `POST /api/super-admin/login` - Login
- `POST /api/super-admin/logout` - Logout
- `GET /api/super-admin/me` - Perfil do usuário
- `POST /api/super-admin/refresh` - Refresh do token

### Tenants (Lojas)
- `GET /api/super-admin/tenants` - Listar tenants
- `GET /api/super-admin/tenants/{id}` - Obter tenant
- `POST /api/super-admin/tenants` - Criar tenant
- `PUT /api/super-admin/tenants/{id}` - Atualizar tenant
- `POST /api/super-admin/tenants/{id}/activate` - Ativar tenant
- `POST /api/super-admin/tenants/{id}/deactivate` - Desativar tenant
- `GET /api/super-admin/tenants/{id}/stats` - Estatísticas do tenant
- `GET /api/super-admin/tenants/{id}/users` - Usuários do tenant

### Usuários
- `GET /api/users` - Listar usuários
- `GET /api/users/{id}` - Obter usuário
- `POST /api/users` - Criar usuário
- `PUT /api/users/{id}` - Atualizar usuário
- `POST /api/users/{id}/activate` - Ativar usuário
- `POST /api/users/{id}/deactivate` - Desativar usuário

### Veículos
- `GET /api/vehicles` - Listar veículos
- `GET /api/vehicles/{id}` - Obter veículo
- `POST /api/vehicles` - Criar veículo
- `PUT /api/vehicles/{id}` - Atualizar veículo
- `DELETE /api/vehicles/{id}` - Deletar veículo

### Leads
- `GET /api/leads` - Listar leads
- `GET /api/leads/dashboard` - Dashboard de leads
- `GET /api/leads/{id}` - Obter lead
- `POST /api/leads/{id}/assign` - Atribuir lead
- `POST /api/leads/{id}/status` - Atualizar status

### Marcas
- `GET /api/brands` - Listar marcas
- `GET /api/brands/{id}` - Obter marca
- `GET /api/brands/{id}/models` - Modelos da marca

### Configurações
- `GET /api/site-config/all` - Todas as configurações
- `GET /api/site-config/auth` - Configurações de autenticação
- `POST /api/site-config/auth` - Atualizar configurações de autenticação

### Sistema
- `GET /api/system-messages` - Mensagens do sistema
- `GET /api/system-messages/{id}` - Mensagem específica

### Manutenção
- `POST /api/super-admin/other-config/clear-cache` - Limpar cache
- `GET /api/super-admin/other-config/storage-info` - Informações de storage
- `POST /api/super-admin/other-config/storage-cleanup` - Limpeza de storage

## 🚨 Tratamento de Erros

O serviço automaticamente trata os seguintes cenários:

```typescript
try {
  const result = await apiService.getTenants();
} catch (error) {
  // error é do tipo ErrorResponse
  console.log(error.error);        // "Erro na requisição"
  console.log(error.message);      // Mensagem detalhada
  console.log(error.status);       // Código HTTP
  console.log(error.messages);     // Erros de validação (se houver)
}
```

## 🔄 Migração do Código Existente

Para migrar do código antigo para o novo serviço:

### Antes:
```typescript
import { authApi, tenantApi, userApi } from '@/lib/api';

const response = await authApi.login(email, password);
const tenants = await tenantApi.getAll();
```

### Depois:
```typescript
import apiService from '@/lib/services/apiService';

const response = await apiService.superAdminLogin(email, password);
const tenants = await apiService.getTenants();
```

## 📝 Notas Importantes

1. **Token JWT**: É automaticamente gerenciado pelo serviço
2. **Base URL**: Configurada via variável de ambiente `NEXT_PUBLIC_API_URL`
3. **Timeout**: Configurado via variável de ambiente `NEXT_PUBLIC_API_TIMEOUT`
4. **Tipos**: Todos os tipos estão definidos em `types/api.ts`
5. **Interceptors**: Axios interceptors para autenticação e tratamento de erros
6. **SSR**: Compatível com Server-Side Rendering do Next.js

## 🧪 Testes

Para testar o serviço:

```typescript
// Teste de conexão
const isConnected = await apiService.superAdminMe();
console.log('Conectado:', isConnected);

// Teste de tenants
const tenants = await apiService.getTenants();
console.log('Tenants:', tenants);
```
