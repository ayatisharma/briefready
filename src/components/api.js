import { SAMPLES } from './demo.js'
import { extractSchema, replySchema } from './schema.js'
import { sameText } from './text.js'
import { mask } from './mask.js'

export const DEMO = import.meta.env?.VITE_USE_MOCK !== 'false'

class Unavailable extends Error {}

async function post(url, body, schema) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    let res
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(20000),
      })
    } catch {
      throw new Unavailable('The AI service did not answer in time.')
    }
    if (res.status === 429) throw new Unavailable('The AI service has reached its limit for now.')
    if (res.ok) {
      const parsed = schema.safeParse(await res.json().catch(() => null))
      if (parsed.success) return parsed.data
    }
  }
  throw new Unavailable('The AI service sent an answer we could not use.')
}

const sample = (text) => SAMPLES.find((s) => sameText(mask(s.text).masked, text))

export async function extract(text) {
  const rulesOnly = (notice) => ({ mode: 'rules', notice, items: [], conflicts: [] })
  if (DEMO) {
    const match = sample(text)
    return match ? match.result : rulesOnly('Demo mode can only read the sample messages.')
  }
  try {
    return await post('/api/extract', { text }, extractSchema)
  } catch (error) {
    if (error instanceof Unavailable) return rulesOnly(error.message)
    throw error
  }
}

export async function readReply(docs, reply, items) {
  if (DEMO) {
    const match = sample(docs[0])
    if (match?.reply && sameText(match.reply.text, reply)) return { changes: match.reply.changes }
    throw new Error('Demo mode can only read the sample reply for the bakery message.')
  }
  const current = items.map(({ category, label, quote }) => ({ category, label, quote }))
  return post('/api/reply', { original: docs[0], reply, items: current }, replySchema)
}
