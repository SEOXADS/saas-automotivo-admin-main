import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { apiService } from '../services'

interface User {
  id: number
  name: string
  email: string
  role: string
  tenant_id?: number
}

interface UseAuthGuardOptions {
  redirectTo?: string
  requireAuth?: boolean
}

export function useAuthGuard(options: UseAuthGuardOptions = {}) {
  const { redirectTo = '/login', requireAuth = true } = options
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        setIsLoading(true)

        const token = localStorage.getItem('super_admin_token')
        const userData = localStorage.getItem('super_admin_user')

        if (!token || !userData) {
          console.log('❌ Nenhum token ou usuário encontrado')
          setIsAuthenticated(false)
          setUser(null)
          router.push('/login')
          return
        }

        try {
          console.log('🔍 Validando token...')
          const response = await apiService.superAdminMe()
          console.log('✅ Token válido, usuário:', response)
          setUser(response)
          setIsAuthenticated(true)
        } catch (error) {
          console.error('❌ Token inválido:', error)

          // Verificar se é erro 500 (problema do backend) ou 401 (token inválido)
          if (error && typeof error === 'object' && 'response' in error) {
            const axiosError = error as { response?: { status?: number } }

            if (axiosError.response?.status === 500) {
              console.log('🚨 Erro 500 no backend - endpoint /me com problema')
              console.log('❌ API do sistema indisponível - redirecionando para login')

              // Para erro 500, mostrar erro e redirecionar para login
              // Não usar dados do localStorage como fallback
              setIsAuthenticated(false)
              setUser(null)
              localStorage.removeItem('super_admin_token')
              localStorage.removeItem('super_admin_user')
              router.push('/login?error=api_unavailable')
              return
            }

            if (axiosError.response?.status === 401) {
              console.log('🚫 Token expirado ou inválido (401)')
              // Limpar dados inválidos para 401
              localStorage.removeItem('super_admin_token')
              localStorage.removeItem('super_admin_user')
            }
          }

          // Se chegou aqui, limpar dados e redirecionar
          setIsAuthenticated(false)
          setUser(null)
          localStorage.removeItem('super_admin_token')
          localStorage.removeItem('super_admin_user')
          router.push('/login')
        }
      } catch (error) {
        console.error('❌ Erro ao verificar autenticação:', error)
        setIsAuthenticated(false)
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [router, redirectTo, requireAuth])

  const logout = () => {
    localStorage.removeItem('super_admin_token')
    localStorage.removeItem('super_admin_user')
    setIsAuthenticated(false)
    setUser(null)
    router.push('/login')
  }

  const refreshAuth = async () => {
    try {
      const response = await apiService.superAdminMe()
      setUser(response)
      setIsAuthenticated(true)
      return true
    } catch (error) {
      console.error('Erro ao renovar autenticação:', error)
      logout()
      return false
    }
  }

  return {
    isAuthenticated,
    isLoading,
    user,
    logout,
    refreshAuth
  }
}
