import { CATEGORIES, categoryState } from '../lib/rules.js'

const SETTLED = ['confirmed', 'yours', 'na']

/** How many of the seven decisions no longer need an answer. */
export function Readiness({ review }) {
  const open = CATEGORIES.filter((c) => !SETTLED.includes(categoryState(c.id, review).status))
  const done = CATEGORIES.length - open.length
  return (
    <div className="mb-4">
      <p className="text-sm font-semibold">{done} of {CATEGORIES.length} decisions settled</p>
      <progress className="mt-1 h-2 w-full accent-ok" max={CATEGORIES.length} value={done} aria-label="Brief readiness" />
      {open.length > 0 && <p className="text-xs text-soft">Still open: {open.map((c) => c.name.toLowerCase()).join(', ')}</p>}
    </div>
  )
}

// These only open a draft. You still choose the person and press send.
export function SendLinks({ text }) {
  const body = encodeURIComponent(text)
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <a className="btn" href={`https://wa.me/?text=${body}`} target="_blank" rel="noreferrer">Open in WhatsApp</a>
      <a className="btn" href={`mailto:?subject=${encodeURIComponent('A few questions about your website')}&body=${body}`}>Open in email</a>
    </div>
  )
}

export function DownloadButton({ text }) {
  function download() {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
    const link = Object.assign(document.createElement('a'), { href: url, download: 'project-brief.txt' })
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <button className="btn" onClick={download}>Download brief</button>
}
