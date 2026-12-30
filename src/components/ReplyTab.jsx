import { useState } from 'react'
import { DEMO, readReply } from '../lib/api.js'
import { SAMPLES } from '../lib/demo.js'
import { mask } from '../lib/mask.js'
import { decide, propose } from '../lib/replies.js'
import { isActive } from '../lib/rules.js'
import { sameText } from '../lib/text.js'

export default function ReplyTab({ review, update }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const sample = DEMO && SAMPLES.find((s) => s.reply && sameText(mask(s.text).masked, review.docs[0]))
  const pending = review.pending || []

  if (review.mode === 'rules')
    return <p className="sheet p-5">Reading replies needs the AI service. Add what you learn under Points instead.</p>

  async function read(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const reply = mask(text.trim()).masked
      const { changes } = await readReply(review.docs, reply, review.items.filter(isActive))
      update((r) => propose(r, reply, changes))
      setText('')
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  return (
    <div className="sheet p-5">
      <h2 className="text-2xl">Client replied?</h2>
      <p className="mt-1 text-sm text-soft">Paste the answer. Nothing changes until you accept it. Emails and phone numbers are hidden first.</p>
      <form onSubmit={read} className="mt-3">
        <textarea className="field min-h-28" aria-label="Client’s reply" maxLength={4000} value={text} onChange={(e) => setText(e.target.value)} />
        <div className="mt-2 flex flex-wrap items-center gap-4">
          <button className="btn btn-main" disabled={!text.trim() || busy || pending.length > 0}>{busy ? 'Reading…' : 'Suggest changes'}</button>
          {sample && <button type="button" className="link" onClick={() => setText(sample.reply.text)}>Use the sample reply</button>}
        </div>
      </form>
      {error && <p role="alert" className="mt-3 rounded-md bg-gap-bg p-3 text-sm">{error}</p>}
      {pending.length > 0 && <p className="mt-4 text-sm font-semibold">Accept or reject each change before pasting another reply.</p>}
      <ul className="mt-3 space-y-4">
        {pending.map(({ item, replaces }) => (
          <li key={item.id} className="rounded-md border border-ink/30 p-3 text-sm">
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded bg-paper p-2">
                <h3>Before</h3>
                {replaces.length ? replaces.map((id) => {
                  const old = review.items.find((i) => i.id === id)
                  return <p key={id}>{old.edited || old.label}: “{old.quote}”</p>
                }) : <p>Nothing replaced</p>}
              </div>
              <div className="rounded bg-marker/40 p-2">
                <h3>After</h3>
                <p>{item.label}: “{item.quote}”</p>
              </div>
            </div>
            {!item.occurrences.length && <p className="mt-2 text-gap">These words are not in the reply, so this can’t be accepted.</p>}
            <div className="mt-2 flex gap-2">
              <button className="btn" disabled={!item.occurrences.length} onClick={() => update((r) => decide(r, item.id, true))}>Accept</button>
              <button className="btn" onClick={() => update((r) => decide(r, item.id, false))}>Reject</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
