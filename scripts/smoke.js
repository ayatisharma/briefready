// Sends the made-up bakery message to a running backend.
// Local:    npm run smoke
// Deployed: npm run smoke -- https://your-site.vercel.app
import { SAMPLES } from '../src/lib/demo.js'
import { extractSchema, replySchema } from '../src/lib/schema.js'
import { createReview, statusOf, categoryState, CATEGORIES } from '../src/lib/rules.js'
import { buildQuestions } from '../src/lib/output.js'

const base = (process.argv[2] || 'http://localhost:5173').replace(/\/$/, '')
const bakery = SAMPLES[0]

async function call(path, body, schema) {
  const res = await fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`${path} returned ${res.status}: ${text.slice(0, 200)}`)
  return schema.parse(JSON.parse(text))
}

try {
  const result = await call('/api/extract', { text: bakery.text }, extractSchema)
  const review = createReview(bakery.text, result)
  console.log('POINTS')
  for (const i of review.items) console.log(`  ${statusOf(i, review).padEnd(9)} ${i.label}  "${i.quote}"`)
  console.log('MISSING:', CATEGORIES.filter((c) => categoryState(c.id, review).status === 'missing').map((c) => c.name).join(', '))
  console.log('CONFLICTS:', review.conflicts.length)
  console.log('QUESTIONS')
  buildQuestions(review).slice(0, 5).forEach((q, n) => console.log(`  ${n + 1}. ${q.text}`))
  const reply = await call(
    '/api/reply',
    { original: bakery.text, reply: bakery.reply.text, items: review.items.map(({ category, label, quote }) => ({ category, label, quote })) },
    replySchema,
  )
  console.log('REPLY CHANGES')
  for (const c of reply.changes) console.log(`  ${c.label}  "${c.quote}"  replaces: ${c.replacesQuotes.join(' | ') || 'nothing'}`)
  console.log('\nOK: the backend answered in the shape the frontend expects.')
} catch (error) {
  console.error('FAILED:', error.message)
  process.exitCode = 1
}
