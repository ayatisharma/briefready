// Shared request checks and error replies.
import { z } from 'zod'
import { mask } from '../src/lib/mask.js'

// The browser allows 4,000 characters. Masking can lengthen text, so allow some room.
const TEXT_LIMIT = 6000
const BODY_LIMIT = 60000

export const maskedText = z
  .string()
  .trim()
  .min(1, 'Text is empty.')
  .max(TEXT_LIMIT, 'Text is too long.')
  .transform((s) => mask(s).masked) // repeat the browser's masking

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export async function readInput(request, schema) {
  if (!request.headers.get('content-type')?.includes('application/json'))
    throw new ApiError(415, 'Send JSON.')
  const raw = await request.text()
  if (raw.length > BODY_LIMIT) throw new ApiError(413, 'Request is too large.')
  let body
  try {
    body = JSON.parse(raw)
  } catch {
    throw new ApiError(400, 'The request is not valid JSON.')
  }
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    throw new ApiError(issue.code === 'too_big' ? 413 : 400, `${issue.path.join('.') || 'body'}: ${issue.message}`)
  }
  return parsed.data
}

const noStore = { 'Cache-Control': 'no-store' }

export const handle = (work) => async (request) => {
  try {
    return Response.json(await work(request), { headers: noStore })
  } catch (error) {
    const known = error instanceof ApiError
    // Never log request text. Only the status and our own message.
    console.error('API error:', known ? `${error.status} ${error.message}` : error.name)
    return Response.json(
      { error: known ? error.message : 'Something went wrong on the server.' },
      { status: known ? error.status : 500, headers: noStore },
    )
  }
}
