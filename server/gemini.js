// One call to Google's Gemini API. No retry here: the browser already retries once.
import { ApiError } from './http.js'

const DEFAULT_MODEL = 'gemini-3.5-flash-lite'
const TIMEOUT_MS = 15000 // shorter than the browser's 20 seconds

export async function askGemini(instructions, data, jsonSchema) {
  const key = process.env.GEMINI_API_KEY
  if (!key) throw new ApiError(500, 'GEMINI_API_KEY is not set on the server.')
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL

  let response
  let body
  try {
    response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instructions }] },
        // Client text is sent as JSON data, separate from the instructions.
        contents: [{ role: 'user', parts: [{ text: JSON.stringify(data) }] }],
        generationConfig: { responseMimeType: 'application/json', responseJsonSchema: jsonSchema },
      }),
    })
    body = await response.json().catch(() => null)
  } catch (error) {
    if (error.name === 'TimeoutError') throw new ApiError(504, 'The AI took too long.')
    throw new ApiError(502, 'Could not reach the AI service.')
  }

  if (response.status === 429) throw new ApiError(429, 'The AI quota is used up for now.')
  if (!response.ok) {
    console.error('Gemini refused the request:', response.status, body?.error?.message)
    throw new ApiError(502, `The AI service returned error ${response.status}.`)
  }

  const text = (body?.candidates?.[0]?.content?.parts || [])
    .filter((p) => !p.thought)
    .map((p) => p.text || '')
    .join('')
  try {
    return JSON.parse(text)
  } catch {
    throw new ApiError(502, 'The AI answer was not valid JSON.')
  }
}
