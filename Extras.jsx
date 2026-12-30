import { useEffect, useState } from 'react'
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

export function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem('theme') === 'dark'
    } catch {
      return false
    }
  })
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light')
    } catch {
      // Storage can be blocked; the switch still works for this visit.
    }
  }, [dark])
  return (
    <button className="btn" aria-pressed={dark} onClick={() => setDark(!dark)}>
      {dark ? 'Light mode' : 'Dark mode'}
    </button>
  )
}

const STEPS = [
  ['Paste', 'Drop in the client’s message. Emails and phone numbers are hidden.'],
  ['Extract', 'Points are pulled out, each with a quote.'],
  ['Verify', 'Code checks every quote against the message.'],
  ['Check gaps', 'Decisions with no quote are marked Missing.'],
  ['Review', 'You edit beside the original.'],
  ['Copy', 'You send the questions yourself.'],
]

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-12">
      <h2 className="text-2xl">How it works</h2>
      <ol className="mt-4 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        {STEPS.map(([name, detail], i) => (
          <li key={name} className="border-t-2 border-ink pt-2">
            <h3>{i + 1}. {name}</h3>
            <p className="text-sm text-soft">{detail}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function Filters({ counts, value, onChange }) {
  const colour = { confirmed: 'text-ok', unclear: 'text-warn', missing: 'text-gap' }
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2" role="group" aria-label="Filter points">
      {Object.entries(counts).map(([key, n]) => (
        <button
          key={key}
          aria-pressed={value === key}
          className={`cursor-pointer rounded-full border-2 px-3 py-1 text-sm font-bold ${colour[key]} ${value === key ? 'border-current bg-sheet' : 'border-transparent hover:border-current'}`}
          onClick={() => onChange(value === key ? null : key)}
        >
          {n} {key}
        </button>
      ))}
      {value && <button className="link" onClick={() => onChange(null)}>Show all</button>}
    </div>
  )
}
