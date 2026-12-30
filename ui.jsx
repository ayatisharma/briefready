import { useState } from 'react'

export const STATUS = {
  confirmed: { name: 'Confirmed', box: 'border-ok bg-ok-bg', text: 'text-ok' },
  unclear: { name: 'Unclear', box: 'border-warn bg-warn-bg', text: 'text-warn' },
  missing: { name: 'Missing', box: 'border-gap bg-gap-bg', text: 'text-gap' },
  yours: { name: 'Yours', box: 'border-ink bg-white', text: 'text-ink' },
  na: { name: 'Not applicable', box: 'border-ink/30 bg-paper', text: 'text-soft' },
}

export function Status({ value }) {
  const s = STATUS[value]
  return <span className={`text-sm font-bold ${s.text}`}>{s.name}</span>
}

export function CopyButton({ text, label, disabled }) {
  const [state, setState] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setState('Copied')
    } catch {
      setState('Copy blocked. Select the text and copy it')
    }
    setTimeout(() => setState(''), 2500)
  }
  return (
    <button className="btn btn-main" onClick={copy} disabled={disabled}>
      <span aria-live="polite">{state || label}</span>
    </button>
  )
}

export function InlineEdit({ value, onSave, label }) {
  const [draft, setDraft] = useState(null)
  if (draft === null)
    return <button className="link" onClick={() => setDraft(value)}>{label}</button>
  return (
    <form
      className="flex w-full flex-wrap gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (draft.trim()) onSave(draft.trim())
        setDraft(null)
      }}
    >
      <input className="field min-w-40 flex-1" autoFocus aria-label={label} value={draft} onChange={(e) => setDraft(e.target.value)} />
      <button className="btn">Save</button>
      <button type="button" className="link" onClick={() => setDraft(null)}>Cancel</button>
    </form>
  )
}
