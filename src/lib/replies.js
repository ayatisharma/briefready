import { isActive, verify } from './rules.js'
import { findQuote, overlaps } from './text.js'

/** Attach the reply to the review and list proposed changes. Nothing is applied yet. */
export function propose(review, reply, changes) {
  const doc = review.docs.push(reply) - 1
  review.pending = changes.map((raw, n) => {
    const item = verify(raw, review.docs, doc, `r${doc}-${n}`)
    const replaces = (raw.replacesQuotes || []).flatMap((quote) =>
      review.items
        .filter((i) => isActive(i) && i.doc < doc)
        .filter((i) => findQuote(review.docs[i.doc], quote).some((q) => i.occurrences.some((o) => overlaps(o, q))))
        // Only replace points about the same decision.
        .filter((i) => i.category === raw.category)
        .map((i) => i.id),
    )
    return { item, replaces: [...new Set(replaces)] }
  })
}

export function decide(review, id, accept) {
  const change = review.pending.find((c) => c.item.id === id)
  review.pending = review.pending.filter((c) => c !== change)
  // A quote that is not in the reply can never be accepted.
  if (!accept || !change.item.occurrences.length) return
  for (const old of review.items) {
    if (change.replaces.includes(old.id)) old.supersededBy = id
    if (old.category === change.item.category) delete old.stillNeeded
  }
  delete review.notes[change.item.category]
  review.items.push(change.item)
}
