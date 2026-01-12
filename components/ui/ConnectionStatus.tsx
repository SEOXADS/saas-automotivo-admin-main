'use client'

import { useState, useEffect } from 'react'
import { Wifi, WifiOff, AlertCircle, CheckCircle } from 'lucide-react'
import { connectionConfig, isHealthyStatus, calculateAverageResponseTime, determineOverallStatus, HealthEndpoint } from '../../lib/config/connection'

interface ConnectionStatusProps {
  className?: string
}

interface HealthCheck {
  endpoint: string
  name: string
  status: 'healthy' | 'unhealthy' | 'error'
  responseTime: number
  error?: string
  expectedStatus: number
  actualStatus?: number
}

export default function ConnectionStatus({ className = '' }: ConnectionStatusProps) {
  const [overallStatus, setOverallStatus] = useState<'checking' | 'connected' | 'disconnected' | 'partial' | 'error' | 'not_authenticated'>('checking')
  const [lastCheck, setLastCheck] = useState<Date>(new Date())
  const [healthChecks, setHealthChecks] = useState<HealthCheck[]>([])
  const [isChecking, setIsChecking] = useState(false)
  const [alerts, setAlerts] = useState<string[]>([])
  const [authStatus, setAuthStatus] = useState<'checking' | 'authenticated' | 'not_authenticated'>('checking')

  // Verificar status de autenticação
  const checkAuthStatus = () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('super_admin_token')
      const user = localStorage.getItem('super_admin_user')

      if (token && user) {
        try {
          const userData = JSON.parse(user)
          if (userData && userData.id) {
            setAuthStatus('authenticated')
            return true
          }
        } catch {
          // JSON inválido
        }
      }

      setAuthStatus('not_authenticated')
      return false
    }
    return false
  }

  const checkEndpoint = async (endpoint: HealthEndpoint): Promise<HealthCheck> => {
    const startTime = Date.now()

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), endpoint.timeout)

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}${endpoint.path}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        signal: controller.signal
      })

      clearTimeout(timeoutId)
      const responseTime = Date.now() - startTime

      const isHealthy = isHealthyStatus(response.status, endpoint.expectedStatus)

      return {
        endpoint: endpoint.path,
        name: endpoint.name,
        status: isHealthy ? 'healthy' : 'unhealthy',
        responseTime,
        expectedStatus: endpoint.expectedStatus,
        actualStatus: response.status,
        error: isHealthy ? undefined : `HTTP ${response.status} (esperado: ${endpoint.expectedStatus})`
      }
    } catch (error) {
      const responseTime = Date.now() - startTime
      let errorMessage = 'Erro de conexão'

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          errorMessage = 'Timeout'
        } else {
          errorMessage = error.message
        }
      }

      return {
        endpoint: endpoint.path,
        name: endpoint.name,
        status: 'error',
        responseTime,
        expectedStatus: endpoint.expectedStatus,
        error: errorMessage
      }
    }
  }

  const checkConnection = async () => {
    if (isChecking) return

    setIsChecking(true)
    setOverallStatus('checking')
    setAlerts([])

    // Verificar autenticação primeiro
    const isAuthenticated = checkAuthStatus()

    if (!isAuthenticated) {
      setOverallStatus('not_authenticated')
      setIsChecking(false)
      setLastCheck(new Date())
      return
    }

    try {
      const checks = await Promise.all(
        connectionConfig.healthEndpoints.map(endpoint => checkEndpoint(endpoint))
      )

      setHealthChecks(checks)

      // Determinar status geral
      const newOverallStatus = determineOverallStatus(checks)
      setOverallStatus(newOverallStatus)

      // Verificar alertas
      const newAlerts: string[] = []

      // Alerta se muitos endpoints estiverem com problema
      const unhealthyCount = checks.filter(c => c.status !== 'healthy').length
      if (unhealthyCount >= connectionConfig.alerts.threshold) {
        newAlerts.push(`${unhealthyCount} endpoints com problema`)
      }

      // Alerta se o tempo de resposta médio for alto
      const avgResponseTime = calculateAverageResponseTime(checks.map(c => c.responseTime))
      if (avgResponseTime > connectionConfig.alerts.maxAverageResponseTime) {
        newAlerts.push(`Tempo de resposta alto: ${avgResponseTime}ms`)
      }

      // Alerta se endpoints críticos falharem
      const criticalFailures = checks.filter(c =>
        connectionConfig.alerts.criticalEndpoints.includes(c.endpoint) && c.status !== 'healthy'
      )
      if (criticalFailures.length > 0) {
        newAlerts.push('Endpoints críticos com problema')
      }

      setAlerts(newAlerts)

    } catch (error) {
      setOverallStatus('error')
      console.error('Erro ao verificar conexão:', error)
    } finally {
      setIsChecking(false)
      setLastCheck(new Date())
    }
  }

  useEffect(() => {
    // Verificar autenticação primeiro
    checkAuthStatus()

    // Só verificar conexão se estiver autenticado
    if (authStatus === 'authenticated') {
      checkConnection()
    }

    // Verificar conexão usando o intervalo configurado
    const interval = setInterval(() => {
      if (authStatus === 'authenticated') {
        checkConnection()
      }
    }, connectionConfig.checkInterval)

    return () => clearInterval(interval)
  }, [authStatus])

  const getStatusIcon = () => {
    switch (overallStatus) {
      case 'connected':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'partial':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />
      case 'disconnected':
        return <WifiOff className="h-4 w-4 text-red-500" />
      case 'not_authenticated':
        return <AlertCircle className="h-4 w-4 text-orange-500" />
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      default:
        return <Wifi className="h-4 w-4 text-gray-400 animate-pulse" />
    }
  }

  const getStatusText = () => {
    switch (overallStatus) {
      case 'connected':
        return 'Conectado'
      case 'partial':
        return 'Parcial'
      case 'disconnected':
        return 'Desconectado'
      case 'not_authenticated':
        return 'Não Autenticado'
      case 'error':
        return 'Erro'
      default:
        return 'Verificando...'
    }
  }

  const getStatusColor = () => {
    switch (overallStatus) {
      case 'connected':
        return 'text-green-600 bg-green-50 border-green-200'
      case 'partial':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      case 'disconnected':
        return 'text-red-600 bg-red-50 border-red-200'
      case 'not_authenticated':
        return 'text-orange-600 bg-orange-50 border-orange-200'
      case 'error':
        return 'text-red-600 bg-red-50 border-red-200'
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const getAverageResponseTime = () => {
    if (healthChecks.length === 0) return 0
    return calculateAverageResponseTime(healthChecks.map(c => c.responseTime))
  }

  return (
    <div className={`relative ${className}`}>
      {/* Status Principal */}
      <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg border text-sm font-medium ${getStatusColor()}`}>
        {getStatusIcon()}
        <span>{getStatusText()}</span>
        <span className="text-xs opacity-75">
          {getAverageResponseTime()}ms
        </span>
        <span className="text-xs opacity-50">
          {lastCheck.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </span>
        <button
          onClick={checkConnection}
          disabled={isChecking}
          className="ml-1 hover:opacity-70 transition-opacity disabled:opacity-50"
          title="Verificar conexão novamente"
        >
          {isChecking ? '⏳' : '🔄'}
        </button>
      </div>

      {/* Alertas */}
      {alerts.length > 0 && (
        <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
          {alerts.map((alert, index) => (
            <div key={index} className="flex items-center space-x-1">
              <span>⚠️</span>
              <span>{alert}</span>
            </div>
          ))}
        </div>
      )}

      {/* Detalhes Expandidos */}
      <div className="mt-2 space-y-1">
        {healthChecks.map((check, index) => (
          <div key={index} className="flex items-center justify-between text-xs px-2 py-1 rounded bg-white/50">
            <div className="flex items-center space-x-2">
              {check.status === 'healthy' ? (
                <CheckCircle className="h-3 w-3 text-green-500" />
              ) : check.status === 'unhealthy' ? (
                <AlertCircle className="h-3 w-3 text-yellow-500" />
              ) : (
                <WifiOff className="h-3 w-3 text-red-500" />
              )}
              <span className="font-medium">{check.name}</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-gray-500">{check.responseTime}ms</span>
              {check.actualStatus && (
                <span className="text-xs text-gray-400">
                  {check.actualStatus}
                </span>
              )}
              {check.error && (
                <span className="text-red-500 text-xs" title={check.error}>
                  ⚠️
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Resumo de Status */}
      {healthChecks.length > 0 && (
        <div className="mt-2 text-xs text-gray-600">
          <div className="flex items-center space-x-4">
            <span>
              ✅ {healthChecks.filter(c => c.status === 'healthy').length} saudáveis
            </span>
            <span>
              ⚠️ {healthChecks.filter(c => c.status === 'unhealthy').length} com problemas
            </span>
            <span>
              ❌ {healthChecks.filter(c => c.status === 'error').length} com erro
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
