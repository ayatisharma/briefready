import { useEffect, useRef } from 'react'
import { statusOf, unusedSentences, vagueHits } from '../lib/rules.js'
import { overlaps } from '../lib/text.js'

// Cut the text at every span edge so overlapping highlights still render correctly.
function Marked({ text, spans, unused, onPick }) {
  const edges = [...new Set([0, text.length, ...[...spans, ...unused].flatMap((s) => [s.start, s.end])])].sort((a, b) => a - b)
  return edges.slice(0, -1).map((start, i) => {
    const piece = { start, end: edges[i + 1] }
    const body = text.slice(piece.start, piece.end)
    const hits = spans.filter((s) => overlaps(s, piece))
    if (hits.length) {
      const hit = hits.find((h) => h.active) || hits[0]
      return (
        <mark key={start} className={`${hit.tone || ''} ${hit.active ? 'active' : ''}`} onClick={() => hit.id && onPick(hit.id)}>{body}</mark>
      )
    }
    if (unused.some((s) => overlaps(s, piece)))
      return <span key={start} className="underline decoration-margin decoration-wavy underline-offset-4">{body}</span>
    return <span key={start}>{body}</span>
  })
}

export default function SourcePane({ review, active, onPick }) {
  const box = useRef(null)

  useEffect(() => {
    const el = box.current?.querySelector('mark.active')
    if (!el) return
    const offset = el.getBoundingClientRect().top - box.current.getBoundingClientRect().top
    box.current.scrollBy({ top: offset - box.current.clientHeight / 3, behavior: 'smooth' })
  }, [active])

  let anyUnused = false
  return (
    <section ref={box} aria-label="Original message" className="sheet sticky top-2 z-10 min-w-0 max-h-[34vh] self-start overflow-auto p-5 lg:top-4 lg:max-h-[calc(100vh-2rem)]">
      {review.docs.map((text, doc) => {
        const spans =
          review.mode === 'rules'
            ? vagueHits(text)
            : review.items.filter((i) => i.doc === doc && !i.removed).flatMap((i) =>
                i.occurrences
                  .filter((_, n) => i.chosen === null || i.chosen === n)
                  .map((s) => ({ ...s, id: i.id, active: active === i.id, tone: statusOf(i, review) === 'unclear' ? 'warn' : 'ok' })),
              )
        const unused = review.mode === 'rules' ? [] : unusedSentences(review, doc)
        anyUnused ||= unused.length > 0
        return (
          <div key={doc} className="mb-5 last:mb-0">
            <h2 className="mb-2 text-lg">{doc === 0 ? 'What the client wrote' : `Client’s reply ${doc}`}</h2>
            <p className="whitespace-pre-wrap border-l-2 border-margin pl-4 text-base leading-8">
              <Marked text={text} spans={spans} unused={unused} onPick={onPick} />
            </p>
          </div>
        )
      })}
      <p className="mt-3 text-xs text-soft">
        {review.mode === 'rules'
          ? 'Highlighted words are on the vague-word list.'
          : `Green underline: confirmed. Amber: unclear.${anyUnused ? ' Wavy underlines are sentences nothing uses yet, so check them.' : ''}`}
      </p>
    </section>
  )
}
