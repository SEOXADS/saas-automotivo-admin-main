// Configuração para verificação de status de conexão
export const connectionConfig = {
  // Intervalo entre verificações (em milissegundos)
  checkInterval: 60000, // 1 minuto

  // Endpoints para verificar a saúde da API
  healthEndpoints: [
    {
      path: '/api/site-config/all',
      name: 'Configurações',
      description: 'Endpoint de configurações do site',
      expectedStatus: 401, // Esperado sem autenticação
      timeout: 5000
    },
    {
      path: '/api/brands',
      name: 'Marcas',
      description: 'Endpoint de marcas de veículos',
      expectedStatus: 401, // Esperado sem autenticação
      timeout: 5000
    },
    {
      path: '/api/vehicles',
      name: 'Veículos',
      description: 'Endpoint de veículos',
      expectedStatus: 401, // Esperado sem autenticação
      timeout: 5000
    },
    {
      path: '/api/super-admin/tenants',
      name: 'Tenants',
      description: 'Endpoint de tenants (super admin)',
      expectedStatus: 401, // Esperado sem autenticação
      timeout: 5000
    }
  ],

  // Configurações de timeout
  defaultTimeout: 10000, // 10 segundos

  // Configurações de retry
  maxRetries: 2,
  retryDelay: 1000, // 1 segundo

  // Configurações de cache
  cacheDuration: 30000, // 30 segundos

  // Configurações de alertas
  alerts: {
    // Alertar se mais de X endpoints estiverem com problema
    threshold: 2,

    // Alertar se o tempo de resposta médio for maior que X ms
    maxAverageResponseTime: 2000,

    // Alertar se algum endpoint específico falhar
    criticalEndpoints: ['/api/super-admin/tenants'] // Endpoint crítico para super admin
  }
}

// Tipos para configuração de conexão
export interface HealthEndpoint {
  path: string
  name: string
  description: string
  expectedStatus: number
  timeout: number
}

export interface ConnectionAlert {
  type: 'warning' | 'error' | 'critical'
  message: string
  endpoint?: string
  timestamp: Date
}

// Função para determinar se um status HTTP é saudável
export const isHealthyStatus = (status: number, expectedStatus: number): boolean => {
  // Se o status esperado é 401 (não autorizado), então 401 é saudável
  if (expectedStatus === 401) {
    return status === 401
  }

  // Para outros casos, 2xx é saudável
  return status >= 200 && status < 300
}

// Função para calcular o tempo de resposta médio
export const calculateAverageResponseTime = (responseTimes: number[]): number => {
  if (responseTimes.length === 0) return 0
  const total = responseTimes.reduce((sum, time) => sum + time, 0)
  return Math.round(total / responseTimes.length)
}

// Função para determinar o status geral baseado nos health checks
export const determineOverallStatus = (healthChecks: Array<{ status: 'healthy' | 'unhealthy' | 'error' }>): 'connected' | 'partial' | 'disconnected' | 'error' => {
  if (healthChecks.length === 0) return 'error'

  const healthyCount = healthChecks.filter(c => c.status === 'healthy').length
  const totalCount = healthChecks.length

  if (healthyCount === totalCount) {
    return 'connected'
  } else if (healthyCount > 0) {
    return 'partial'
  } else {
    return 'disconnected'
  }
}
