import { findQuote, sentences, overlaps } from './text.js'

export const CATEGORIES = [
  { id: 'pages', name: 'Pages', question: 'How many pages should the site have, and what goes on each?' },
  { id: 'features', name: 'Features', question: 'What should visitors be able to do on the site?' },
  { id: 'content', name: 'Content owner', question: 'Who will provide the text and images?' },
  { id: 'design', name: 'Design direction', question: 'Can you share two websites whose look you like?' },
  { id: 'deadline', name: 'Deadline', question: 'What date do you need the site live?' },
  { id: 'budget', name: 'Budget', question: 'What budget do you have in mind?' },
  { id: 'done', name: 'Definition of done', question: 'What must work for you to call it finished?' },
]

export const TYPES = ['deliverable', 'feature', 'constraint', 'date', 'responsibility']

export const VAGUE_TERMS = [
  'etc', 'and/or', 'modern', 'quickly', 'asap', 'soon', 'fast', 'simple', 'nice', 'clean',
  'attractive', 'professional', 'user-friendly', 'good looking', 'some', 'several', 'better',
  'flexible', 'as appropriate', 'if possible', 'tbd', 'and so on',
]

export function vagueHits(text) {
  return VAGUE_TERMS.flatMap((term) =>
    findQuote(text, term).map((span) => ({ ...span, term })),
  ).sort((a, b) => a.start - b.start)
}

// "no", "not" and friends in the same clause, shortly before the quote or inside it.
function negated(text, span) {
  const clause = text.slice(0, span.start).split(/[.!?;,\n]|\bbut\b/i).pop()
  const near = clause.trim().split(/\s+/).slice(-4).join(' ')
  return /\b(no|not|never|without|don['’]?t|doesn['’]?t|won['’]?t)\b/i.test(
    `${near} ${text.slice(span.start, span.end)}`,
  )
}

/** Turn one model item into a checked item. `doc` is 0 for the request, 1+ for replies. */
export function verify(raw, docs, doc, id) {
  const text = docs[doc]
  const occurrences = findQuote(text, raw.quote)
  let chosen = occurrences.length === 1 ? 0 : null
  if (occurrences.length > 1 && raw.context) {
    const [ctx, ...more] = findQuote(text, raw.context)
    if (ctx && !more.length) {
      const inside = occurrences.filter((o) => overlaps(o, ctx))
      if (inside.length === 1) chosen = occurrences.indexOf(inside[0])
    }
  }
  return { ...raw, id, doc, occurrences, chosen }
}

export const isActive = (item) => !item.removed && !item.supersededBy
export const isFound = (item) => item.occurrences?.length > 0

export function openConflicts(review) {
  return review.conflicts.filter((c) =>
    c.itemIds.every((id) => isActive(review.items.find((i) => i.id === id))),
  )
}

export function reasons(item, review) {
  if (item.yours) return []
  if (!isFound(item)) return ['The quoted words are not in the message']
  const text = review.docs[item.doc]
  const spans = item.chosen === null ? item.occurrences : [item.occurrences[item.chosen]]
  const out = []
  const quoted = text.slice(spans[0].start, spans[0].end)
  const vague = [...new Set(vagueHits(quoted).map((h) => h.term))]
  if (vague.length) out.push(`Vague wording: “${vague.join('”, “')}”`)
  if (spans.some((s) => negated(text, s))) out.push('A “no” or “not” sits next to these words')
  if (item.chosen === null) out.push('This phrase appears more than once. Pick the one meant')
  if (item.ambiguous) out.push(item.note || 'Can be read more than one way')
  if (openConflicts(review).some((c) => c.itemIds.includes(item.id))) out.push('May conflict with another line')
  return out
}

export function statusOf(item, review) {
  if (item.yours) return 'yours'
  return reasons(item, review).length ? 'unclear' : 'confirmed'
}

export function categoryState(categoryId, review) {
  const items = review.items.filter((i) => i.category === categoryId && isActive(i))
  const supported = items.filter((i) => i.yours || isFound(i))
  const note = review.notes[categoryId]
  const stillNeeded = supported.map((i) => i.stillNeeded).filter(Boolean)
  let status
  if (note?.notApplicable) status = 'na'
  else if (note?.text || note?.ticked) status = 'yours'
  else if (!supported.length) status = 'missing'
  else if (supported.some((i) => statusOf(i, review) === 'unclear')) status = 'unclear'
  else status = stillNeeded.length ? 'missing' : 'confirmed'
  return { status, items: supported, note, stillNeeded }
}

export function unusedSentences(review, doc = 0) {
  const used = review.items
    .filter((i) => i.doc === doc && !i.removed)
    .flatMap((i) => i.occurrences || [])
  return sentences(review.docs[doc]).filter((s) => !used.some((u) => overlaps(s, u)))
}

export function createReview(text, result) {
  const docs = [text]
  const items = result.items.map((raw, n) => verify(raw, docs, 0, `p${n + 1}`))
  const conflicts = (result.conflicts || []).flatMap((c, n) => {
    // Both quotes must really be in the message before a pair is shown.
    const ids = [c.aQuote, c.bQuote].map((q) => {
      const spans = findQuote(text, q)
      return items.find((i) => i.occurrences.some((o) => spans.some((s) => overlaps(o, s))))?.id
    })
    return ids[0] && ids[1] && ids[0] !== ids[1]
      ? [{ id: `c${n + 1}`, itemIds: ids, question: c.question }]
      : []
  })
  return { mode: result.mode || 'ai', notice: result.notice, docs, items, conflicts, notes: {} }
}
