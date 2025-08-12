import { ToolError, mapUnknownError } from '../../../lib/tools/errors';
import { logger } from '../../../lib/tools/logger';
import { mdToHtml } from '../../../lib/tools/mdToHtml';
import { MarkdownToHtmlInputSchema } from '../../../lib/tools/types';
import { errorResponse, parseAndValidate, successResponse } from '../../../lib/tools/validate';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const requestId = crypto.randomUUID();
  const started = Date.now();
  try {
    const input = await parseAndValidate(req, MarkdownToHtmlInputSchema);
    logger.info('api.mdToHtml.received', { requestId, size: input.markdown.length });
    const data = await mdToHtml(input);
    logger.info('api.mdToHtml.success', { requestId, ms: Date.now() - started, outputLength: data.html.length });
    return successResponse(data, requestId);
  } catch (err) {
    const toolErr: ToolError = mapUnknownError(err);
    logger.error('api.mdToHtml.error', { requestId, code: toolErr.code, message: toolErr.message });
    return errorResponse(toolErr, requestId);
  }
}
