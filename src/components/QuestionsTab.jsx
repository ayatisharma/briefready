import { useState } from 'react'
import { buildQuestions, questionsToText } from '../lib/output.js'
import { CopyButton, InlineEdit } from './ui.jsx'
import { SendLinks } from './Extras.jsx'

export const questionList = (review) => {
  const all = [...buildQuestions(review), ...review.added].map((q) => ({ ...q, text: review.reworded[q.id] || q.text }))
  const kept = all.filter((q) => !review.skipped.includes(q.id))
  return { send: kept.slice(0, 5), later: [...kept.slice(5), ...all.filter((q) => review.skipped.includes(q.id))] }
}

export default function QuestionsTab({ review, update }) {
  const [draft, setDraft] = useState('')
  const { send, later } = questionList(review)
  return (
    <div className="sheet p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">Questions to send</h2>
        <CopyButton label="Copy questions" text={questionsToText(send)} disabled={!send.length} />
      </div>
      <p className="mt-1 text-sm text-soft">Most blocking first, five at most. Nothing is sent for you.</p>
      {send.length > 0 && <SendLinks text={questionsToText(send)} />}

      <ol className="mt-4 list-decimal space-y-4 pl-5">
        {send.map((q) => (
          <li key={q.id}>
            <p>{q.text}</p>
            <div className="mt-1 flex flex-wrap items-center gap-4">
              <span className="text-xs text-soft">{q.why}</span>
              <InlineEdit label="Reword" value={q.text} onSave={(t) => update((r) => (r.reworded[q.id] = t))} />
              <button className="link" onClick={() => update((r) => r.skipped.push(q.id))}>Leave out</button>
            </div>
          </li>
        ))}
      </ol>
      {!send.length && <p className="mt-4 text-sm">No open questions.</p>}

      <form
        className="mt-5 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!draft.trim()) return
          update((r) => r.added.push({ id: `own-${Date.now()}`, why: 'Added by you', text: draft.trim() }))
          setDraft('')
        }}
      >
        <input className="field" aria-label="Your own question" placeholder="Add your own question" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <button className="btn">Add</button>
      </form>

      {later.length > 0 && (
        <section className="mt-6 border-t border-ink/15 pt-3">
          <h3>Not in this round</h3>
          <ul className="mt-2 space-y-2 text-sm">
            {later.map((q) => (
              <li key={q.id} className="flex justify-between gap-3">
                <span>{q.text}</span>
                {review.skipped.includes(q.id) && (
                  <button className="link" onClick={() => update((r) => (r.skipped = r.skipped.filter((id) => id !== q.id)))}>Put back</button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
