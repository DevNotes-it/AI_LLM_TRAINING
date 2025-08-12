import { cloudCover } from '../../../lib/tools/cloudCover';
import { ToolError, mapUnknownError } from '../../../lib/tools/errors';
import { logger } from '../../../lib/tools/logger';
import { CloudCoverInputSchema } from '../../../lib/tools/types';
import { errorResponse, parseAndValidate, successResponse } from '../../../lib/tools/validate';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const requestId = crypto.randomUUID();
  const started = Date.now();
  try {
    const input = await parseAndValidate(req, CloudCoverInputSchema);
    logger.info('api.cloudCover.received', { requestId, input });
    const data = await cloudCover(input);
    logger.info('api.cloudCover.success', { requestId, ms: Date.now() - started });
    return successResponse(data, requestId);
  } catch (err) {
    const toolErr: ToolError = mapUnknownError(err);
    logger.error('api.cloudCover.error', { requestId, code: toolErr.code, message: toolErr.message });
    return errorResponse(toolErr, requestId);
  }
}
