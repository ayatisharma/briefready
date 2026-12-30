import { buildBrief, briefToText } from '../lib/output.js'
import { CATEGORIES, categoryState, isActive, isFound, statusOf } from '../lib/rules.js'
import { CopyButton, Status } from './ui.jsx'
import { DownloadButton, PrintButton } from './Extras.jsx'

export function BriefTab({ review }) {
  const sections = buildBrief(review)
  return (
    <div className="sheet p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">Project brief</h2>
        <div className="flex flex-wrap gap-2">
          <PrintButton />
          <DownloadButton text={briefToText(sections)} />
          <CopyButton label="Copy brief" text={briefToText(sections)} />
        </div>
      </div>
      <p className="mt-1 text-sm text-soft">A draft, not a legal contract. Only the client’s confirmed words and your own entries appear here.</p>
      {sections.map((s) => (
        <section key={s.id} className="mt-4 border-t border-ink/15 pt-3">
          <h3>{s.name}</h3>
          <ul className="mt-1 space-y-1 text-sm">
            {s.lines.map((l, n) => (
              <li key={n} className={l.open ? 'font-semibold text-gap' : ''}>
                {l.quoted ? `“${l.text}”` : l.text}
                {l.mark && <span className="text-soft"> ({l.mark})</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

export function ChecklistTab({ review, update }) {
  const deliverables = review.items.filter(
    (i) => isActive(i) && (isFound(i) || i.yours) && ['deliverable', 'feature'].includes(i.type),
  )
  const rows = [
    ...deliverables.map((i) => ({ id: i.id, name: i.edited || i.label, status: statusOf(i, review) })),
    ...CATEGORIES.map((c) => ({ id: c.id, name: `${c.name} agreed`, status: categoryState(c.id, review).status })),
  ]
  const text = rows
    .map((r) => `[${review.ticked[r.id] ? 'x' : ' '}] ${r.name}${['unclear', 'missing'].includes(r.status) ? ' (to be confirmed)' : ''}`)
    .join('\n')
  return (
    <div className="sheet p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">Deliverables checklist</h2>
        <CopyButton label="Copy checklist" text={text} />
      </div>
      <ul className="mt-3 divide-y divide-ink/15">
        {rows.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-3 py-2">
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" className="size-4 accent-ink" checked={!!review.ticked[r.id]} onChange={(e) => update((d) => (d.ticked[r.id] = e.target.checked))} />
              {r.name}
            </label>
            <Status value={r.status} />
          </li>
        ))}
      </ul>
    </div>
  )
}
