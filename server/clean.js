// Tidy the AI's answer, then check it against the schema the browser uses.
import { extractSchema, replySchema } from '../src/lib/schema.js'
import { TYPES, CATEGORIES } from '../src/lib/rules.js'
import { findQuote, overlaps } from '../src/lib/text.js'
import { ApiError } from './http.js'

const KNOWN = [...CATEGORIES.map((c) => c.id), 'other']
const OPTIONAL = ['context', 'note', 'stillNeeded', 'followUp']

function tidyItems(list) {
  if (!Array.isArray(list)) throw new ApiError(502, 'The AI answer had the wrong shape.')
  const seen = new Set()
  return list.slice(0, 60).flatMap((raw) => {
    if (!raw || typeof raw.quote !== 'string' || !raw.quote.trim()) return []
    if (typeof raw.label !== 'string' || !raw.label.trim()) return []
    const item = {
      ...raw,
      type: TYPES.includes(raw.type) ? raw.type : 'constraint',
      category: KNOWN.includes(raw.category) ? raw.category : 'other',
    }
    for (const key of OPTIONAL) if (typeof item[key] !== 'string' || !item[key].trim()) delete item[key]
    if (typeof item.ambiguous !== 'boolean') delete item.ambiguous
    const id = `${item.category}|${item.quote.toLowerCase()}`
    if (seen.has(id)) return []
    seen.add(id)
    return [item]
  })
}

function check(schema, value) {
  const parsed = schema.safeParse(value)
  if (!parsed.success) throw new ApiError(502, 'The AI answer had the wrong shape.')
  return parsed.data
}

export function cleanExtract(answer, text) {
  const items = tidyItems(answer?.items)
  // Keep only conflicts whose two quotes are really in the message.
  const conflicts = (Array.isArray(answer?.conflicts) ? answer.conflicts : []).filter(
    (c) => c && c.question && findQuote(text, c.aQuote).length && findQuote(text, c.bQuote).length,
  )
  // The screen links a conflict to two points, so add a point if the AI left one side out.
  for (const quote of conflicts.flatMap((c) => [c.aQuote, c.bQuote])) {
    const spans = findQuote(text, quote)
    const covered = items.some((i) => findQuote(text, i.quote).some((a) => spans.some((b) => overlaps(a, b))))
    if (!covered) items.push({ type: 'constraint', category: 'other', label: quote, quote })
  }
  return check(extractSchema, { items, conflicts })
}

export const cleanReply = (answer) =>
  check(replySchema, {
    changes: tidyItems(answer?.changes).map((c) => ({
      ...c,
      replacesQuotes: Array.isArray(c.replacesQuotes) ? c.replacesQuotes.filter((q) => typeof q === 'string') : [],
    })),
  })
