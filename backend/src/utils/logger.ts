/**
 * utils/logger.ts
 *
 * A simple structured logger.
 *
 * WHY NOT console.log:
 * console.log has no log levels, no timestamps, and no structure. In
 * production you want to filter by severity. In development you want
 * readable output. A logger gives you both.
 *
 * WHY NOT winston/pino here:
 * We implement a thin wrapper so you can see the pattern without the
 * abstraction of a full library. In a real production app you'd swap
 * this implementation for pino or winston without changing any callers.
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  data?: unknown;
}

function formatLog(entry: LogEntry): string {
  const base = `[${entry.timestamp}] [${entry.level.toUpperCase()}] ${entry.message}`;
  if (entry.data !== undefined) {
    const dataStr =
      entry.data instanceof Error
        ? entry.data.stack ?? entry.data.message
        : JSON.stringify(entry.data, null, 2);
    return `${base}\n${dataStr}`;
  }
  return base;
}

function log(level: LogLevel, message: string, data?: unknown): void {
  const entry: LogEntry = {
    level,
    message,
    timestamp: new Date().toISOString(),
    data,
  };

  const formatted = formatLog(entry);

  switch (level) {
    case 'error':
      console.error(formatted);
      break;
    case 'warn':
      console.warn(formatted);
      break;
    default:
      console.log(formatted);
  }
}

export const logger = {
  debug: (message: string, data?: unknown) => log('debug', message, data),
  info: (message: string, data?: unknown) => log('info', message, data),
  warn: (message: string, data?: unknown) => log('warn', message, data),
  error: (message: string, data?: unknown) => log('error', message, data),
};
