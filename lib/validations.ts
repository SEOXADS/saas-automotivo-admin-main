import { z } from 'zod'

// Validação para criação de tenant
export const createTenantSchema = z.object({
  name: z.string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .regex(/^[a-zA-ZÀ-ÿ0-9\s\-\.]+$/, 'Nome contém caracteres inválidos'),

  email: z.string()
    .email('Email inválido')
    .max(255, 'Email deve ter no máximo 255 caracteres'),

  domain: z.string()
    .min(3, 'Domínio deve ter pelo menos 3 caracteres')
    .max(63, 'Domínio deve ter no máximo 63 caracteres')
    .regex(/^[a-z0-9]([a-z0-9\-]{0,61}[a-z0-9])?$/, 'Domínio deve conter apenas letras minúsculas, números e hífens')
    .refine(val => !val.startsWith('-') && !val.endsWith('-'), 'Domínio não pode começar ou terminar com hífen'),

  subdomain: z.string()
    .min(2, 'Subdomínio deve ter pelo menos 2 caracteres')
    .max(63, 'Subdomínio deve ter no máximo 63 caracteres')
    .regex(/^[a-z0-9]([a-z0-9\-]{0,61}[a-z0-9])?$/, 'Subdomínio deve conter apenas letras minúsculas, números e hífens')
    .refine(val => !val.startsWith('-') && !val.endsWith('-'), 'Subdomínio não pode começar ou terminar com hífen'),

  plan: z.enum(['basic', 'premium', 'enterprise'], {
    errorMap: () => ({ message: 'Plano deve ser basic, premium ou enterprise' })
  }),

  admin_name: z.string()
    .min(2, 'Nome do administrador deve ter pelo menos 2 caracteres')
    .max(100, 'Nome do administrador deve ter no máximo 100 caracteres')
    .regex(/^[a-zA-ZÀ-ÿ\s]+$/, 'Nome deve conter apenas letras'),

  admin_email: z.string()
    .email('Email do administrador inválido')
    .max(255, 'Email deve ter no máximo 255 caracteres'),

  admin_password: z.string()
    .min(8, 'Senha deve ter pelo menos 8 caracteres')
    .max(100, 'Senha deve ter no máximo 100 caracteres')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
           'Senha deve conter pelo menos: 1 letra minúscula, 1 maiúscula, 1 número e 1 caractere especial'),

  admin_password_confirmation: z.string(),

  description: z.string()
    .max(500, 'Descrição deve ter no máximo 500 caracteres')
    .optional(),

  phone: z.string()
    .regex(/^\(\d{2}\)\s\d{4,5}-\d{4}$/, 'Telefone deve estar no formato (11) 99999-9999')
    .optional(),

  cnpj: z.string()
    .regex(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/, 'CNPJ deve estar no formato 00.000.000/0000-00')
    .optional(),

  address: z.object({
    street: z.string().max(255, 'Endereço deve ter no máximo 255 caracteres').optional(),
    city: z.string().max(100, 'Cidade deve ter no máximo 100 caracteres').optional(),
    state: z.string().length(2, 'Estado deve ter 2 caracteres').optional(),
    zip_code: z.string().regex(/^\d{5}-?\d{3}$/, 'CEP deve estar no formato 00000-000').optional(),
  }).optional(),
}).refine(data => data.admin_password === data.admin_password_confirmation, {
  message: 'Senhas do administrador não coincidem',
  path: ['admin_password_confirmation']
})

// Validação para atualização de tenant
export const updateTenantSchema = z.object({
  name: z.string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .regex(/^[a-zA-ZÀ-ÿ0-9\s\-\.]+$/, 'Nome contém caracteres inválidos')
    .optional(),

  email: z.string()
    .email('Email inválido')
    .max(255, 'Email deve ter no máximo 255 caracteres')
    .optional(),

  domain: z.string()
    .min(3, 'Domínio deve ter pelo menos 3 caracteres')
    .max(63, 'Domínio deve ter no máximo 63 caracteres')
    .regex(/^[a-z0-9]([a-z0-9\-]{0,61}[a-z0-9])?$/, 'Domínio deve conter apenas letras minúsculas, números e hífens')
    .refine(val => !val.startsWith('-') && !val.endsWith('-'), 'Domínio não pode começar ou terminar com hífen')
    .optional(),

  description: z.string()
    .max(500, 'Descrição deve ter no máximo 500 caracteres')
    .optional(),

  phone: z.string()
    .regex(/^\(\d{2}\)\s\d{4,5}-\d{4}$/, 'Telefone deve estar no formato (11) 99999-9999')
    .optional(),

  cnpj: z.string()
    .regex(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/, 'CNPJ deve estar no formato 00.000.000/0000-00')
    .optional(),

  address: z.object({
    street: z.string().max(255, 'Endereço deve ter no máximo 255 caracteres').optional(),
    city: z.string().max(100, 'Cidade deve ter no máximo 100 caracteres').optional(),
    state: z.string().length(2, 'Estado deve ter 2 caracteres').optional(),
    zip_code: z.string().regex(/^\d{5}-?\d{3}$/, 'CEP deve estar no formato 00000-000').optional(),
  }).optional(),
})

// Validação para criação de usuário
export const createUserSchema = z.object({
  name: z.string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .regex(/^[a-zA-ZÀ-ÿ\s]+$/, 'Nome deve conter apenas letras'),

  email: z.string()
    .email('Email inválido')
    .max(255, 'Email deve ter no máximo 255 caracteres'),

  password: z.string()
    .min(8, 'Senha deve ter pelo menos 8 caracteres')
    .max(100, 'Senha deve ter no máximo 100 caracteres')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
           'Senha deve conter pelo menos: 1 letra minúscula, 1 maiúscula, 1 número e 1 caractere especial'),

  password_confirmation: z.string(),

  role: z.enum(['admin', 'manager', 'salesperson', 'user'], {
    errorMap: () => ({ message: 'Role deve ser admin, manager, salesperson ou user' })
  }),

  // criação de usuário real via /api/auth/register requer subdomínio do tenant
  tenant_subdomain: z.string()
    .min(2, 'Subdomínio é obrigatório')
    .regex(/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/, 'Subdomínio inválido'),

  phone: z.string()
    .regex(/^\(\d{2}\)\s\d{4,5}-\d{4}$/, 'Telefone deve estar no formato (11) 99999-9999')
    .optional(),
}).refine(data => data.password === data.password_confirmation, {
  message: 'Senhas não coincidem',
  path: ['password_confirmation']
})

// Validação para atualização de usuário (sem senha)
export const updateUserSchema = z.object({
  name: z.string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .regex(/^[a-zA-ZÀ-ÿ\s]+$/, 'Nome deve conter apenas letras')
    .optional(),

  email: z.string()
    .email('Email inválido')
    .max(255, 'Email deve ter no máximo 255 caracteres')
    .optional(),

  role: z.enum(['admin', 'manager', 'salesperson', 'user'], {
    errorMap: () => ({ message: 'Role deve ser admin, manager, salesperson ou user' })
  }).optional(),

  phone: z.string()
    .regex(/^\(\d{2}\)\s\d{4,5}-\d{4}$/, 'Telefone deve estar no formato (11) 99999-9999')
    .optional(),
})

// Validação para mudança de senha
export const changePasswordSchema = z.object({
  current_password: z.string().min(1, 'Senha atual é obrigatória'),
  new_password: z.string()
    .min(8, 'Nova senha deve ter pelo menos 8 caracteres')
    .max(100, 'Nova senha deve ter no máximo 100 caracteres')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
           'Nova senha deve conter pelo menos: 1 letra minúscula, 1 maiúscula, 1 número e 1 caractere especial'),
  new_password_confirmation: z.string(),
}).refine(data => data.new_password === data.new_password_confirmation, {
  message: 'Novas senhas não coincidem',
  path: ['new_password_confirmation']
})

// Validação para configurações do sistema
export const systemSettingsSchema = z.object({
  app_name: z.string()
    .min(1, 'Nome da aplicação é obrigatório')
    .max(100, 'Nome da aplicação deve ter no máximo 100 caracteres'),

  app_url: z.string()
    .url('URL inválida')
    .max(255, 'URL deve ter no máximo 255 caracteres'),

  admin_email: z.string()
    .email('Email inválido')
    .max(255, 'Email deve ter no máximo 255 caracteres'),

  timezone: z.string()
    .min(1, 'Fuso horário é obrigatório'),

  date_format: z.string()
    .min(1, 'Formato de data é obrigatório'),

  session_timeout: z.number()
    .min(5, 'Timeout de sessão deve ser pelo menos 5 minutos')
    .max(1440, 'Timeout de sessão deve ser no máximo 1440 minutos (24h)'),

  max_login_attempts: z.number()
    .min(3, 'Máximo de tentativas deve ser pelo menos 3')
    .max(10, 'Máximo de tentativas deve ser no máximo 10'),

  password_min_length: z.number()
    .min(6, 'Comprimento mínimo da senha deve ser pelo menos 6')
    .max(50, 'Comprimento mínimo da senha deve ser no máximo 50'),
})

// Tipos TypeScript derivados dos schemas
export type CreateTenantData = z.infer<typeof createTenantSchema>
export type UpdateTenantData = z.infer<typeof updateTenantSchema>
export type CreateUserData = z.infer<typeof createUserSchema>
export type UpdateUserData = z.infer<typeof updateUserSchema>
export type ChangePasswordData = z.infer<typeof changePasswordSchema>
export type SystemSettingsData = z.infer<typeof systemSettingsSchema>

// Função helper para formatar erros de validação
export const formatValidationErrors = (error: z.ZodError) => {
  return error.errors.reduce((acc, err) => {
    const path = err.path.join('.')
    acc[path] = err.message
    return acc
  }, {} as Record<string, string>)
}
