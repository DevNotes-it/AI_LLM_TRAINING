export type ToolErrorCode =
  | 'VALIDATION'
  | 'NOT_FOUND'
  | 'UPSTREAM'
  | 'RATE_LIMIT'
  | 'UNKNOWN';

export class ToolError extends Error {
  readonly code: ToolErrorCode;
  readonly status: number;
  readonly details?: unknown;
  constructor(code: ToolErrorCode, message: string, status: number, details?: unknown) {
    super(message);
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function mapUnknownError(err: unknown): ToolError {
  if (err instanceof ToolError) return err;
  return new ToolError('UNKNOWN', err instanceof Error ? err.message : 'Unknown error', 500);
}
