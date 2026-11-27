export interface AppConfig {
  port: number
  dbPath: string
  timeZone: string
  monthlyBudgetUsd: number
  budgetAlertWebhookUrl?: string
}

const toNumber = (value: string | undefined, fallback: number, name: string): number => {
  if (value === undefined || value === '') return fallback
  const parsed = Number(value)
  if (Number.isNaN(parsed)) throw new Error(`${name} must be a number, got "${value}"`)
  return parsed
}

// API_PORT wins; PORT is what hosting platforms such as Railway set
const portSource = (env: NodeJS.ProcessEnv) => (env.API_PORT ? 'API_PORT' : 'PORT')

export const loadConfig = (env: NodeJS.ProcessEnv = process.env): AppConfig => ({
  port: toNumber(env[portSource(env)], 4000, portSource(env)),
  dbPath: env.DB_PATH || 'data/usage.db',
  timeZone: env.APP_TIMEZONE || 'Asia/Ho_Chi_Minh',
  monthlyBudgetUsd: toNumber(env.MONTHLY_BUDGET_USD, 30, 'MONTHLY_BUDGET_USD'),
  budgetAlertWebhookUrl: env.BUDGET_ALERT_WEBHOOK_URL || undefined,
})
