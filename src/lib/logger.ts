import { Log } from '@/types'

const logs: Log[] = []
const MAX_LOGS = 500

export function addLog(
  level: Log['level'],
  message: string,
  data?: Record<string, unknown>
): Log {
  const log: Log = {
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    level,
    message,
    data,
  }

  logs.unshift(log)
  if (logs.length > MAX_LOGS) logs.pop()

  // Console output with color
  const prefix = {
    info: '\x1b[36m[INFO]\x1b[0m',
    warn: '\x1b[33m[WARN]\x1b[0m',
    error: '\x1b[31m[ERROR]\x1b[0m',
    success: '\x1b[32m[SUCCESS]\x1b[0m',
  }[level]

  console.log(`${prefix} ${new Date().toLocaleTimeString()} - ${message}`, data || '')

  return log
}

export function getLogs(limit = 100): Log[] {
  return logs.slice(0, limit)
}

export function clearLogs(): void {
  logs.length = 0
}
