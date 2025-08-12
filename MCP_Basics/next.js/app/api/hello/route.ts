// Basic health check route
export async function GET() {
    return Response.json({ status: 'ok' });
}
