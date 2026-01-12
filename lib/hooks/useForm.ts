'use client'

import { useState, useCallback } from 'react'
import { z } from 'zod'
import { formatValidationErrors } from '../validations'

interface UseFormOptions<T> {
  schema: z.ZodSchema<T>
  onSubmit: (data: T) => Promise<void> | void
  initialValues?: Partial<T>
}

export function useForm<T extends Record<string, any>>({
  schema,
  onSubmit,
  initialValues = {}
}: UseFormOptions<T>) {
  const [values, setValues] = useState<Partial<T>>(initialValues)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  const setValue = useCallback((name: keyof T, value: any) => {
    setValues(prev => ({ ...prev, [name]: value }))

    // Limpar erro do campo quando o usuário começar a digitar
    if (errors[name as string]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[name as string]
        return newErrors
      })
    }
  }, [errors])

  const setFieldTouched = useCallback((name: keyof T) => {
    setTouched(prev => ({ ...prev, [name]: true }))
  }, [])

  const validateField = useCallback((name: keyof T, value: any) => {
    try {
      const fieldSchema = schema.shape[name as string]
      if (fieldSchema) {
        fieldSchema.parse(value)
        return null
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return error.errors[0]?.message || 'Erro de validação'
      }
    }
    return null
  }, [schema])

  const validate = useCallback(() => {
    try {
      schema.parse(values)
      setErrors({})
      return true
    } catch (error) {
      if (error instanceof z.ZodError) {
        setErrors(formatValidationErrors(error))
        return false
      }
      return false
    }
  }, [schema, values])

  const handleSubmit = useCallback(async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault()
    }

    setIsSubmitting(true)

    try {
      const isValid = validate()
      if (!isValid) {
        return
      }

      const validatedData = schema.parse(values)
      await onSubmit(validatedData)
    } catch (error) {
      console.error('Erro no envio do formulário:', error)
    } finally {
      setIsSubmitting(false)
    }
  }, [validate, schema, values, onSubmit])

  const reset = useCallback(() => {
    setValues(initialValues)
    setErrors({})
    setTouched({})
    setIsSubmitting(false)
  }, [initialValues])

  const getFieldProps = useCallback((name: keyof T) => ({
    value: values[name] || '',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setValue(name, e.target.value)
    },
    onBlur: () => {
      setFieldTouched(name)
      const error = validateField(name, values[name])
      if (error) {
        setErrors(prev => ({ ...prev, [name]: error }))
      }
    },
    error: touched[name as string] ? errors[name as string] : undefined
  }), [values, errors, touched, setValue, setFieldTouched, validateField])

  return {
    values,
    errors,
    touched,
    isSubmitting,
    setValue,
    setFieldTouched,
    validate,
    handleSubmit,
    reset,
    getFieldProps,
    isValid: Object.keys(errors).length === 0,
    isDirty: Object.keys(touched).length > 0
  }
}
