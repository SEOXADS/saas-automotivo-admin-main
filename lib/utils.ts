import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(new Date(date))
}

export function formatDateTime(date: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date))
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('pt-BR').format(value)
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function generateRandomPassword(length: number = 12): string {
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*'
  let password = ''
  for (let i = 0; i < length; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length))
  }
  return password
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validateSubdomain(subdomain: string): boolean {
  const subdomainRegex = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/
  return subdomainRegex.test(subdomain)
}

export function getStatusColor(status: string): {
  bg: string
  text: string
  border: string
} {
  switch (status) {
    case 'active':
      return {
        bg: 'bg-success-50',
        text: 'text-success-700',
        border: 'border-success-200'
      }
    case 'inactive':
      return {
        bg: 'bg-secondary-50',
        text: 'text-secondary-700',
        border: 'border-secondary-200'
      }
    case 'suspended':
      return {
        bg: 'bg-danger-50',
        text: 'text-danger-700',
        border: 'border-danger-200'
      }
    default:
      return {
        bg: 'bg-secondary-50',
        text: 'text-secondary-700',
        border: 'border-secondary-200'
      }
  }
}

export function getPlanColor(plan: string): {
  bg: string
  text: string
  border: string
} {
  switch (plan) {
    case 'basic':
      return {
        bg: 'bg-secondary-50',
        text: 'text-secondary-700',
        border: 'border-secondary-200'
      }
    case 'premium':
      return {
        bg: 'bg-accent-50',
        text: 'text-accent-700',
        border: 'border-accent-200'
      }
    case 'enterprise':
      return {
        bg: 'bg-primary-50',
        text: 'text-primary-700',
        border: 'border-primary-200'
      }
    default:
      return {
        bg: 'bg-secondary-50',
        text: 'text-secondary-700',
        border: 'border-secondary-200'
      }
  }
}

export function debounce<T extends (...args: never[]) => void>(
  func: T,
  delay: number
): T {
  let timeoutId: number
  return ((...args: Parameters<T>) => {
    clearTimeout(timeoutId)
    timeoutId = window.setTimeout(() => func(...args), delay)
  }) as T
}
