export const dynamic = 'force-dynamic';

const FORMATO = /^G-[A-Z0-9]+$/;

export function GET() {
  const id = process.env['GA_MEASUREMENT_ID']?.trim() ?? '';
  return Response.json({ id: FORMATO.test(id) ? id : null });
}
