// The AI is faked here, so these tests need no key and no internet.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { POST as extract } from '../api/extract.js'
import { POST as reply } from '../api/reply.js'
import { SAMPLES } from '../src/lib/demo.js'
import { extractSchema, replySchema } from '../src/lib/schema.js'
import { createReview } from '../src/lib/rules.js'

const [bakery] = SAMPLES
const call = (handler, body, raw) =>
  handler(new Request('http://x', { method: 'POST', headers: { 'content-type': 'application/json' }, body: raw ?? JSON.stringify(body) }))

const gemini = (answer, status = 200) =>
  vi.fn(async () =>
    Response.json({ candidates: [{ content: { parts: [{ text: typeof answer === 'string' ? answer : JSON.stringify(answer) }] } }] }, { status }),
  )

beforeEach(() => {
  vi.stubEnv('GEMINI_API_KEY', 'test-key')
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('POST /api/extract', () => {
  it('returns what the frontend expects', async () => {
    vi.stubGlobal('fetch', gemini(bakery.result))
    const res = await call(extract, { text: bakery.text })
    expect(res.status).toBe(200)
    const data = extractSchema.parse(await res.json())
    expect(createReview(bakery.text, data).conflicts).toHaveLength(1)
  })
  it('masks contacts before they reach the AI and keeps the key in a header', async () => {
    const fake = gemini({ items: [], conflicts: [] })
    vi.stubGlobal('fetch', fake)
    await call(extract, { text: 'Mail a@b.com or call +91 98765 43210' })
    const [url, options] = fake.mock.calls[0]
    expect(options.body).not.toMatch(/a@b\.com|98765/)
    expect(url).not.toContain('test-key')
    expect(options.headers['x-goog-api-key']).toBe('test-key')
  })
  it('cleans empty fields, bad categories and invented conflicts', async () => {
    vi.stubGlobal('fetch', gemini({
      items: [{ type: 'x', category: 'y', label: 'A', quote: 'a form', note: null, followUp: '' }, { label: 'no quote' }],
      conflicts: [{ aQuote: 'a form', bQuote: 'not there', question: '?' }],
    }))
    const data = await (await call(extract, { text: 'I need a form' })).json()
    expect(data).toEqual({ items: [{ type: 'constraint', category: 'other', label: 'A', quote: 'a form' }], conflicts: [] })
  })
  it('rejects bad input', async () => {
    expect((await call(extract, { text: '  ' })).status).toBe(400)
    expect((await call(extract, {})).status).toBe(400)
    expect((await call(extract, null, '{oops')).status).toBe(400)
    expect((await call(extract, { text: 'a'.repeat(6001) })).status).toBe(413)
  })
  it('reports AI problems with the right status', async () => {
    vi.stubGlobal('fetch', gemini({}, 429))
    expect((await call(extract, { text: 'hi' })).status).toBe(429)
    vi.stubGlobal('fetch', gemini('not json'))
    expect((await call(extract, { text: 'hi' })).status).toBe(502)
    vi.stubGlobal('fetch', vi.fn(async () => { throw new DOMException('slow', 'TimeoutError') }))
    expect((await call(extract, { text: 'hi' })).status).toBe(504)
    vi.stubEnv('GEMINI_API_KEY', '')
    expect((await call(extract, { text: 'hi' })).status).toBe(500)
  })
})

describe('POST /api/reply', () => {
  it('returns suggested changes', async () => {
    vi.stubGlobal('fetch', gemini({ changes: bakery.reply.changes }))
    const res = await call(reply, { original: bakery.text, reply: bakery.reply.text, items: bakery.result.items })
    expect(res.status).toBe(200)
    expect(replySchema.parse(await res.json()).changes).toHaveLength(3)
  })
})
