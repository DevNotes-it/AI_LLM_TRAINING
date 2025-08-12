import { z } from 'zod';
import { ToolError } from './errors';

export async function parseAndValidate<T extends z.ZodTypeAny>(req: Request, schema: T): Promise<z.infer<T>> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch (e) {
    throw new ToolError('VALIDATION', 'Invalid JSON body', 400, { cause: (e as Error).message });
  }
  const result = schema.safeParse(raw);
  if (!result.success) {
    throw new ToolError('VALIDATION', 'Invalid input', 422, { issues: result.error.issues });
  }
  return result.data;
}

export function successResponse(data: unknown, requestId: string, status = 200): Response {
  return Response.json({ data, meta: { requestId } }, { status });
}

export function errorResponse(err: ToolError, requestId: string): Response {
  return Response.json(
    {
      error: { code: err.code, message: err.message, details: err.details },
      meta: { requestId },
    },
    { status: err.status }
  );
}
