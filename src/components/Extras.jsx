import { useEffect, useState } from 'react'
import { CATEGORIES, categoryState, vagueHits } from '../lib/rules.js'

const SETTLED = ['confirmed', 'yours', 'na']
const BLOCK = { confirmed: 'bg-ok', yours: 'bg-ink', na: 'bg-ink/30', unclear: 'bg-warn', missing: 'bg-gap' }

/** How many of the seven decisions no longer need an answer. */
export function Readiness({ review }) {
  const open = CATEGORIES.filter((c) => !SETTLED.includes(categoryState(c.id, review).status))
  const done = CATEGORIES.length - open.length
  return (
    <div className="no-print mb-4">
      <p className="text-sm font-semibold">{done} of {CATEGORIES.length} decisions settled</p>
      <div className="mt-1 flex gap-1" aria-hidden="true">
        {CATEGORIES.map((c) => (
          <span key={c.id} title={c.name} className={`h-3 flex-1 rounded-sm ${BLOCK[categoryState(c.id, review).status]}`} />
        ))}
      </div>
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
    <div className="no-print mb-3 flex flex-wrap items-center gap-2" role="group" aria-label="Filter points">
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

export function VagueHint({ text }) {
  const words = [...new Set(vagueHits(text).map((h) => h.term))]
  if (!words.length) return null
  return (
    <p className="mt-3 text-sm" aria-live="polite">
      Vague words so far:{' '}
      {words.map((w) => <span key={w} className="mr-1 inline-block rounded bg-marker px-2 font-semibold">{w}</span>)}
    </p>
  )
}

export function PrintButton() {
  return <button className="btn" onClick={() => window.print()}>Print or save PDF</button>
}

const PARTS = [
  ['Build a '], ['modern', 'unclear'], [' '], ['website for our bakery', 'confirmed'], [' '], ['quickly', 'unclear'],
  ['. We need '], ['an online menu and a contact form', 'confirmed'], ['. '], ['I’ll send photos', 'confirmed'], ['.'],
]
const NOTES = {
  confirmed: ['Confirmed', 'Stated in the message, shown with the exact words.'],
  unclear: ['Unclear', 'Said, but open to more than one reading.'],
  missing: ['Missing', 'Nothing about budget, text or when it counts as done.'],
}

/** The home page example: a message being marked up. Pick a label to focus on it. */
export function HeroDemo() {
  const [focus, setFocus] = useState(null)
  let order = 0
  return (
    <div className="mt-8">
      <p className="sheet -rotate-1 p-5 text-lg leading-10">
        {PARTS.map(([text, kind], i) =>
          kind ? (
            <span key={i} className={`hl hl-${kind} ${focus && focus !== kind ? 'hl-off' : ''}`} style={{ animationDelay: `${0.3 + order++ * 0.45}s` }}>
              {text}
            </span>
          ) : (
            text
          ),
        )}
      </p>
      <div className="mt-5 space-y-2">
        {Object.entries(NOTES).map(([key, [name, meaning]]) => (
          <button
            key={key}
            aria-pressed={focus === key}
            onClick={() => setFocus(focus === key ? null : key)}
            className={`tile tile-${key} ${focus === key ? 'translate-x-2' : ''}`}
          >
            <span className="font-display font-semibold">{name}</span>
            <span className="block text-sm">{meaning}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
