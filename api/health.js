// GET /api/health : a quick setup check. It never shows the key.
export function GET() {
  return Response.json({ ok: true, keyConfigured: Boolean(process.env.GEMINI_API_KEY) })
}
