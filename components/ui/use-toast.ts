import { create } from 'zustand'

export interface Toast {
  id: string
  title?: string
  description?: string
  type: 'success' | 'error' | 'warning' | 'info'
  duration?: number
}

interface ToastState {
  toasts: Toast[]
  addToast: (toast: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void
  clearAll: () => void
}

export const useToast = create<ToastState>((set) => ({
  toasts: [],

  addToast: (toast) => {
    const id = Math.random().toString(36).substring(2, 9)
    const newToast: Toast = {
      id,
      duration: 5000,
      ...toast,
    }

    set((state) => ({
      toasts: [...state.toasts, newToast],
    }))

    // Auto remover após duration
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }))
    }, newToast.duration)
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }))
  },

  clearAll: () => {
    set({ toasts: [] })
  },
}))

// Função helper para mostrar toast
export const toast = {
  success: (title: string, description?: string) => {
    useToast.getState().addToast({
      type: 'success',
      title,
      description,
    })
  },

  error: (title: string, description?: string) => {
    useToast.getState().addToast({
      type: 'error',
      title,
      description,
    })
  },

  warning: (title: string, description?: string) => {
    useToast.getState().addToast({
      type: 'warning',
      title,
      description,
    })
  },

  info: (title: string, description?: string) => {
    useToast.getState().addToast({
      type: 'info',
      title,
      description,
    })
  },
}
