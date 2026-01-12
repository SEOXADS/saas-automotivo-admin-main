/// <reference types="next" />
/// <reference types="next/image-types/global" />

// NOTE: This file should not be edited
// see https://nextjs.org/docs/basic-features/typescript for more information.

declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV: 'development' | 'production' | 'test'
    PORT: string
    HOSTNAME: string

    // API Configuration
    NEXT_PUBLIC_API_URL: string
    NEXT_PUBLIC_API_TIMEOUT: string

    // Authentication
    JWT_SECRET: string
    SESSION_SECRET: string

    // Observação: Frontend não acessa banco diretamente
    // DATABASE_URL não é necessário

    // Upload/Storage
    NEXT_PUBLIC_UPLOAD_URL?: string
    NEXT_PUBLIC_MAX_FILE_SIZE?: string

    // Email Configuration
    SMTP_HOST?: string
    SMTP_PORT?: string
    SMTP_USER?: string
    SMTP_PASS?: string

    // Monitoring
    SENTRY_DSN?: string
    NEXT_PUBLIC_SENTRY_DSN?: string
  }
}
