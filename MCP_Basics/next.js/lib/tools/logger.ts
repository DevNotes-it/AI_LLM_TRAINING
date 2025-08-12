type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogFields {
  [key: string]: unknown;
}

const LEVEL_ORDER: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 };
const DEFAULT_LEVEL: LogLevel = (process.env.LOG_LEVEL as LogLevel) || 'info';

function shouldLog(level: LogLevel): boolean {
  return LEVEL_ORDER[level] >= LEVEL_ORDER[DEFAULT_LEVEL];
}

function base(fields: LogFields): LogFields {
  return { ts: new Date().toISOString(), ...fields };
}

function log(level: LogLevel, msg: string, fields: LogFields = {}): void {
  if (!shouldLog(level)) return;
  const rec = base({ level, msg, ...fields });
  // Structured JSON log for easier parsing
  // eslint-disable-next-line no-console
  console[level === 'error' ? 'error' : level === 'warn' ? 'warn' : 'log'](JSON.stringify(rec));
}

export const logger = {
  debug: (msg: string, fields?: LogFields) => log('debug', msg, fields),
  info: (msg: string, fields?: LogFields) => log('info', msg, fields),
  warn: (msg: string, fields?: LogFields) => log('warn', msg, fields),
  error: (msg: string, fields?: LogFields) => log('error', msg, fields),
};

export function logToolCall(tool: string, phase: 'start' | 'success' | 'error', fields: LogFields = {}): void {
  const level: LogLevel = phase === 'error' ? 'error' : phase === 'start' ? 'info' : 'info';
  logger[level](`tool.${tool}.${phase}`, { tool, phase, ...fields });
}
