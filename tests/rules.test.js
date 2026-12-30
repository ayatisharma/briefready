import { describe, it, expect } from 'vitest'
import { SAMPLES } from '../src/lib/demo.js'
import { createReview, categoryState, statusOf, unusedSentences, verify } from '../src/lib/rules.js'
import { buildBrief, buildQuestions, briefToText } from '../src/lib/output.js'
import { findQuote } from '../src/lib/text.js'
import { mask } from '../src/lib/mask.js'
import { propose, decide } from '../src/lib/replies.js'

const [bakery, tuition] = SAMPLES
const load = (s) => createReview(mask(s.text).masked, s.result)
const byLabel = (r, label) => r.items.find((i) => i.label === label)

describe('bakery example from the Round 1 plan', () => {
  const r = load(bakery)
  it('labels points as the plan shows', () => {
    expect(statusOf(byLabel(r, 'Contact form'), r)).toBe('confirmed')
    expect(statusOf(byLabel(r, 'Deadline'), r)).toBe('unclear')
    expect(statusOf(byLabel(r, 'One page'), r)).toBe('unclear')
    expect(categoryState('budget', r).status).toBe('missing')
    expect(categoryState('content', r).status).toBe('missing')
  })
  it('orders the top five questions as the plan shows', () => {
    expect(buildQuestions(r).map((q) => q.id)).toEqual(['c1', 'deadline', 'content', 'done', 'design', 'budget'])
  })
  it('keeps vague words out of the brief', () => {
    const text = briefToText(buildBrief(r))
    expect(text).not.toContain('quickly')
    expect(text).toContain('To be confirmed')
  })
})

describe('evidence checks', () => {
  it('ignores spacing and punctuation but not words', () => {
    expect(findQuote("I'll   send, photos.", 'I’ll send photos')).toHaveLength(1)
    expect(findQuote('Send photos', 'send videos')).toHaveLength(0)
    expect(findQuote('a tomato', 'to')).toHaveLength(0)
  })
  it('never confirms an invented quote', () => {
    const item = verify({ quote: 'live chat', category: 'features' }, ['We need a form.'], 0, 'x')
    expect(statusOf(item, { docs: ['We need a form.'], items: [item], conflicts: [] })).toBe('unclear')
  })
  it('flags negation and repeated phrases', () => {
    const r = load(tuition)
    expect(statusOf(byLabel(r, 'Online payments'), r)).toBe('unclear')
    const form = byLabel(r, 'Contact form')
    expect(form.occurrences).toHaveLength(2)
    expect(form.chosen).toBeNull()
  })
  it('lists sentences nothing uses', () => {
    expect(unusedSentences(load(tuition)).map((s) => s.text)).toContain('Thanks a lot!')
  })
  it('masks contacts but not dates or prices', () => {
    const { masked } = mask('a@b.com, +91 98765 43210, 15-03-2027, Rs 25,000')
    expect(masked).toBe('[email hidden], [phone hidden], 15-03-2027, Rs 25,000')
  })
})

describe('client reply', () => {
  it('changes nothing until accepted, then keeps the earlier value', () => {
    const r = load(bakery)
    propose(r, bakery.reply.text, bakery.reply.changes)
    expect(r.items).toHaveLength(8)
    for (const { item } of [...r.pending]) decide(r, item.id, true)
    expect(buildQuestions(r).map((q) => q.id)).toEqual(['done', 'design', 'budget'])
    expect(byLabel(r, 'Deadline').supersededBy).toBeTruthy()
    expect(categoryState('content', r).status).toBe('confirmed')
  })
})
