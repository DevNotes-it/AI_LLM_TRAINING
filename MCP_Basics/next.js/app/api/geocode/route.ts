import { ToolError, mapUnknownError } from '../../../lib/tools/errors';
import { geocode } from '../../../lib/tools/geocode';
import { logger } from '../../../lib/tools/logger';
import { GeocodeInputSchema } from '../../../lib/tools/types';
import { errorResponse, parseAndValidate, successResponse } from '../../../lib/tools/validate';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const requestId = crypto.randomUUID();
  const started = Date.now();
  try {
    const input = await parseAndValidate(req, GeocodeInputSchema);
    logger.info('api.geocode.received', { requestId, input });
    const data = await geocode(input);
    logger.info('api.geocode.success', { requestId, ms: Date.now() - started });
    return successResponse(data, requestId);
  } catch (err) {
    const toolErr: ToolError = mapUnknownError(err);
    logger.error('api.geocode.error', { requestId, code: toolErr.code, message: toolErr.message });
    return errorResponse(toolErr, requestId);
  }
}
