// POST /api/reply : suggests changes based on the client's answer. Nothing is applied here.
import { z } from 'zod'
import { handle, readInput, maskedText } from '../server/http.js'
import { askGemini } from '../server/gemini.js'
import { REPLY_PROMPT, replyJsonSchema } from '../server/prompts.js'
import { cleanReply } from '../server/clean.js'
import { mask } from '../src/lib/mask.js'

const short = z.string().max(6000).transform((s) => mask(s).masked)
const input = z.object({
  original: maskedText,
  reply: maskedText,
  items: z
    .array(z.object({ category: z.string().max(40), label: short, quote: short.optional() }))
    .max(80),
})

export const POST = handle(async (request) => {
  const { original, reply, items } = await readInput(request, input)
  const answer = await askGemini(
    REPLY_PROMPT,
    { original_message: original, current_points: items, client_reply: reply },
    replyJsonSchema,
  )
  return cleanReply(answer)
})
