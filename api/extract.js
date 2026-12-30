// POST /api/extract : turns a client's message into quoted points and possible conflicts.
import { z } from 'zod'
import { handle, readInput, maskedText } from '../server/http.js'
import { askGemini } from '../server/gemini.js'
import { EXTRACT_PROMPT, extractJsonSchema } from '../server/prompts.js'
import { cleanExtract } from '../server/clean.js'

const input = z.object({ text: maskedText })

export const POST = handle(async (request) => {
  const { text } = await readInput(request, input)
  const answer = await askGemini(EXTRACT_PROMPT, { client_message: text }, extractJsonSchema)
  return cleanExtract(answer, text)
})
