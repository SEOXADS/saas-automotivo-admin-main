'use client'

import { useState, useCallback } from 'react'

interface CepData {
  cep: string
  logradouro: string
  complemento: string
  bairro: string
  localidade: string
  uf: string
  ibge: string
  gia: string
  ddd: string
  siafi: string
}

interface UseCepReturn {
  cepData: CepData | null
  loading: boolean
  error: string | null
  searchCep: (cep: string) => Promise<void>
  clearCep: () => void
}

export function useCep(): UseCepReturn {
  const [cepData, setCepData] = useState<CepData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const searchCep = useCallback(async (cep: string) => {
    if (!cep || cep.length < 8) {
      setError('CEP deve ter pelo menos 8 dígitos')
      return
    }

    // Remove caracteres não numéricos
    const cleanCep = cep.replace(/\D/g, '')

    if (cleanCep.length !== 8) {
      setError('CEP deve ter exatamente 8 dígitos')
      return
    }

    setLoading(true)
    setError(null)

    try {
      // Usar a API pública do ViaCEP
      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`)

      if (!response.ok) {
        throw new Error('Erro ao buscar CEP')
      }

      const data = await response.json()

      if (data.erro) {
        setError('CEP não encontrado')
        setCepData(null)
        return
      }

      setCepData(data)
      setError(null)
    } catch {
      setError('Erro ao buscar CEP. Tente novamente.')
      setCepData(null)
    } finally {
      setLoading(false)
    }
  }, [])

  const clearCep = useCallback(() => {
    setCepData(null)
    setError(null)
  }, [])

  return {
    cepData,
    loading,
    error,
    searchCep,
    clearCep
  }
}
