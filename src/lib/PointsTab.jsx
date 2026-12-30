import { CATEGORIES, categoryState, reasons, statusOf, isActive } from '../lib/rules.js'
import { InlineEdit, Status, STATUS } from './ui.jsx'

const CATEGORY_NAMES = [...CATEGORIES.map((c) => [c.id, c.name]), ['other', 'Project']]

function Card({ item, review, update, active, setActive }) {
  const status = statusOf(item, review)
  const why = reasons(item, review)
  const patch = (change) => update((r) => Object.assign(r.items.find((i) => i.id === item.id), change))
  const earlier = review.items.filter((i) => i.supersededBy === item.id)

  if (item.removed)
    return (
      <li className="flex justify-between gap-3 px-3 text-sm text-soft">
        <s>{item.label}</s>
        <button className="link" onClick={() => patch({ removed: false })}>Restore</button>
      </li>
    )

  return (
    <li id={`card-${item.id}`} className={`rounded-r-md border-l-4 p-3 ${STATUS[status].box} ${active === item.id ? 'ring-2 ring-ink' : ''}`}>
      <div className="flex flex-wrap items-baseline gap-x-3">
        <Status value={status} />
        <h3 className="text-base">{item.edited || item.label}</h3>
        {item.edited && <span className="text-xs font-semibold">Edited by you</span>}
      </div>
      {item.quote && (
        <button className="link mt-1 block text-left" aria-pressed={active === item.id} onClick={() => setActive(item.id)}>
          “{item.quote}”
        </button>
      )}
      {why.map((w) => <p key={w} className="mt-1 text-sm">{w}</p>)}

      {item.chosen === null && item.occurrences.length > 1 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {item.occurrences.map((o, n) => {
            const text = review.docs[item.doc]
            return (
              <button key={o.start} className="btn bg-white text-left font-normal" onClick={() => { patch({ chosen: n }); setActive(item.id) }}>
                …{text.slice(Math.max(0, o.start - 15), o.end + 18)}…
              </button>
            )
          })}
        </div>
      )}

      {earlier.map((e) => (
        <p key={e.id} className="mt-1 text-sm text-soft">Earlier: <s>{e.edited || e.label}</s> (“{e.quote}”)</p>
      ))}

      <div className="mt-2 flex flex-wrap items-center gap-4">
        <InlineEdit label="Edit" value={item.edited || item.label} onSave={(edited) => patch({ edited })} />
        <label className="text-sm">
          Filed under{' '}
          <select className="rounded border border-ink/40 bg-white p-1" value={item.category} onChange={(e) => patch({ category: e.target.value })}>
            {CATEGORY_NAMES.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <button className="link" onClick={() => patch({ removed: true })}>Remove</button>
      </div>
    </li>
  )
}

export default function PointsTab(props) {
  const { review, update, filter } = props
  const open = CATEGORIES.map((c) => ({ ...c, ...categoryState(c.id, review) })).filter(
    (c) => !['confirmed', 'unclear'].includes(c.status) && (!filter || c.status === filter),
  )
  const items = review.items.filter(
    (i) => !i.supersededBy && (!filter || (!i.removed && statusOf(i, review) === filter)),
  )
  const conflicts = review.conflicts.filter((c) =>
    c.itemIds.every((id) => isActive(review.items.find((i) => i.id === id))),
  )
  const setNote = (id, note) => update((r) => (r.notes[id] = note))

  return (
    <div className="space-y-7">
      {(!filter || filter === 'unclear') && conflicts.map((c) => (
        <section key={c.id} className="rounded-md border-2 border-warn bg-warn-bg p-4">
          <h2 className="text-lg">These two may not both be true</h2>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {c.itemIds.map((id) => {
              const item = review.items.find((i) => i.id === id)
              return (
                <button key={id} className="cursor-pointer rounded-md bg-sheet p-3 text-left text-sm hover:bg-marker" onClick={() => props.setActive(id)}>
                  “{item.quote}”
                </button>
              )
            })}
          </div>
          <p className="mt-2 text-sm">Ask the client: {c.question}</p>
        </section>
      ))}

      {items.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl">What the message says</h2>
          <ul className="space-y-3">{items.map((i) => <Card key={i.id} item={i} {...props} />)}</ul>
        </section>
      )}

      {(!filter || filter === 'missing') && <section>
        <h2 className="mb-1 text-xl">{review.mode === 'rules' ? 'Seven things to check' : 'What it doesn’t say'}</h2>
        {review.mode === 'rules' && <p className="mb-3 text-sm text-soft">Tick what the message covers.</p>}
        <ul className="mt-3 space-y-3">
          {open.map((c) => (
            <li key={c.id} className={`rounded-r-md border-l-4 p-3 ${STATUS[c.status].box}`}>
              <div className="flex flex-wrap items-baseline gap-x-3">
                <Status value={c.status} />
                <h3 className="text-base">{c.name}</h3>
              </div>
              {c.stillNeeded.map((s) => <p key={s} className="text-sm">{s}: to be confirmed</p>)}
              {c.note?.text && <p className="text-sm">{c.note.text} (added by you)</p>}
              <div className="mt-2 flex flex-wrap items-center gap-4">
                {review.mode === 'rules' && (
                  <label className="flex gap-2 text-sm">
                    <input type="checkbox" checked={!!c.note?.ticked} onChange={(e) => setNote(c.id, { ...c.note, ticked: e.target.checked })} />
                    The message covers this
                  </label>
                )}
                <InlineEdit label={c.note?.text ? 'Change' : 'I know the answer'} value={c.note?.text || ''} onSave={(text) => setNote(c.id, { text })} />
                {c.note?.text || c.note?.notApplicable ? (
                  <button className="link" onClick={() => setNote(c.id, undefined)}>Undo</button>
                ) : (
                  <button className="link" onClick={() => setNote(c.id, { notApplicable: true })}>Doesn’t apply</button>
                )}
              </div>
            </li>
          ))}
          {!open.length && <li className="text-sm text-soft">{filter ? 'Nothing is missing.' : 'All seven decisions have something against them.'}</li>}
        </ul>
      </section>}
    </div>
  )
}
