'use client'

import { useState, useEffect, createContext, useContext, ReactNode } from 'react'
import { authApi } from './api'

interface User {
  id: number
  name: string
  email: string
  role: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
/Users/gabrielcarvalho/Cloud-Drive/seo-para/saas-automotivo-admin-main2
  useEffect(() => {
    // Só executa no cliente
    if (typeof window !== 'undefined') {
      checkAuth()
    }
  }, [])

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('super_admin_token')
      if (token) {
        const response = await authApi.me()
        setUser(response.data)
      }
    } catch {
      localStorage.removeItem('super_admin_token')
      localStorage.removeItem('super_admin_user')
    } finally {
      setIsLoading(false)
    }
  }

  const login = async (email: string, password: string) => {
    const response = await authApi.login({ email, password })

    localStorage.setItem('super_admin_token', response.access_token)
    localStorage.setItem('super_admin_user', JSON.stringify(response.user))

    setUser(response.user)
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } catch {
      // Ignorar erros de logout
    } finally {
      localStorage.removeItem('super_admin_token')
      localStorage.removeItem('super_admin_user')
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider')
  }
  return context
}
