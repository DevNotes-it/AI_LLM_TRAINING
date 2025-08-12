// Deprecated endpoint. Consolidated into /api/chat. Returns 410 Gone.
export const runtime = 'nodejs';

export async function POST() {
  return Response.json({
    error: 'Deprecated: use /api/chat',
    meta: { deprecated: true, replacement: '/api/chat' }
  }, { status: 410 });
}
