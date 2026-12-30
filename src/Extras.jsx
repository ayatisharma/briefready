import { useEffect, useState } from 'react'
import { CATEGORIES, categoryState, vagueHits } from '../lib/rules.js'

const SETTLED = ['confirmed', 'yours', 'na']
const BLOCK = { confirmed: 'bg-ok', yours: 'bg-ink', na: 'bg-ink/30', unclear: 'bg-warn', missing: 'bg-gap' }

/** How many of the seven decisions no longer need an answer. */
export function Readiness({ review }) {
  const open = CATEGORIES.filter((c) => !SETTLED.includes(categoryState(c.id, review).status))
  const done = CATEGORIES.length - open.length
  return (
    <div className="no-print sheet mb-4 flex items-center gap-4 p-4">
      <div className="ring" style={{ '--fill': `${(done / CATEGORIES.length) * 360}deg` }} aria-hidden="true">
        <span>{Math.round((done / CATEGORIES.length) * 100)}%</span>
      </div>
      <div className="min-w-0 flex-1">
      <p className="text-sm font-semibold">{done === CATEGORIES.length ? 'Ready to start: every decision is settled' : `${done} of ${CATEGORIES.length} decisions settled`}</p>
      <div className="mt-1 flex gap-1" aria-hidden="true">
        {CATEGORIES.map((c) => (
          <span key={c.id} title={c.name} className={`h-3 flex-1 rounded-sm ${BLOCK[categoryState(c.id, review).status]}`} />
        ))}
      </div>
      {open.length > 0 && <p className="mt-1 text-xs text-soft">Still open: {open.map((c) => c.name.toLowerCase()).join(', ')}</p>}
      </div>
    </div>
  )
}

// These only open a draft. You still choose the person and press send.
export function SendLinks({ text }) {
  const body = encodeURIComponent(text)
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <details className="w-full">
        <summary className="cursor-pointer text-sm font-semibold">Preview what your client will see</summary>
        <p className="bubble">{text}</p>
      </details>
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

const COMPARE = [
  ['Gaps in the message', 'Can be filled in without saying so', 'Shown as Missing'],
  ['Proof for each point', 'You check it yourself', 'Quote checked by code'],
  ['Vague words', 'Easy to pass over', 'Flagged as Unclear'],
]

const FAQ = [
  ['Does it send anything to my client?', 'No. It only prepares a draft. You choose who gets it and press send.'],
  ['Does Confirmed mean the client agreed?', 'No. It means the words are in their message. You still check the meaning with them.'],
  ['Is my text saved?', 'The review is not saved. Refreshing the page clears it.'],
]

export function HowItWorks() {
  return (
    <>
    <Playground />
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

    <section className="mx-auto max-w-6xl px-4 pb-12">
      <h2 className="text-2xl">Why not just ask a chatbot?</h2>
      <div className="sheet mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b-2 border-ink">
              <th className="p-3"><span className="sr-only">What matters</span></th>
              <th className="p-3">Plain chatbot</th>
              <th className="bg-marker p-3">BriefReady</th>
            </tr>
          </thead>
          <tbody>
            {COMPARE.map(([topic, chat, ours]) => (
              <tr key={topic} className="border-t border-ink/15">
                <th className="p-3">{topic}</th>
                <td className="p-3 text-soft">{chat}</td>
                <td className="p-3 font-semibold">{ours}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 text-2xl">Common questions</h2>
      <div className="mt-4 space-y-3">
        {FAQ.map(([q, a]) => (
          <details key={q} className="sheet p-4">
            <summary className="cursor-pointer font-semibold">{q}</summary>
            <p className="mt-2 text-sm text-soft">{a}</p>
          </details>
        ))}
      </div>
      <button className="btn btn-main mt-8" onClick={() => document.getElementById('request')?.focus()}>Try it with a message</button>
    </section>
    </>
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

/* ---- Games: practise spotting what a client really said ---- */
const ROLLS = [
  'We need a modern website soon.',
  'Make us a simple, clean and professional page.',
  'Add a menu, a map and our phone number.',
  'Can you build it quickly? Something nice, etc.',
  'I want a better gallery with some photos, if possible.',
  'The booking form should email the owner.',
]
const PIPS = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]]

function MarkedWords({ text, hits }) {
  const out = []
  let at = 0
  for (const h of hits) {
    out.push(text.slice(at, h.start))
    out.push(<span key={h.start} className="hl hl-unclear">{text.slice(h.start, h.end)}</span>)
    at = h.end
  }
  out.push(text.slice(at))
  return out
}

function DiceGame() {
  const [face, setFace] = useState(0)
  const [turn, setTurn] = useState(0)
  const [guess, setGuess] = useState(null)
  const text = ROLLS[face]
  const hits = vagueHits(text)
  const roll = () => {
    // Always land on a different face.
    setFace((face + 1 + Math.floor(Math.random() * 5)) % 6)
    setTurn(turn + 1)
    setGuess(null)
  }
  return (
    <div className="sheet p-5">
      <h3 className="text-xl">Roll a client message</h3>
      <div className="mt-4 flex items-center gap-4">
        <button onClick={roll} aria-label={`Roll the dice. It shows ${face + 1}`} key={turn} className={`die ${turn ? 'die-roll' : ''}`}>
          {Array.from({ length: 9 }, (_, i) => <span key={i} className={PIPS[face].includes(i) ? 'pip' : ''} />)}
        </button>
        <p className="text-sm text-soft">Tap the dice for a new message.</p>
      </div>
      {turn > 0 && (
        <div aria-live="polite">
          <p className="mt-4 text-lg leading-9">{guess === null ? text : <MarkedWords text={text} hits={hits} />}</p>
          <p className="mt-3 text-sm font-semibold">How many vague words are in it?</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[0, 1, 2, 3, 4].map((n) => (
              <button key={n} className={`btn ${guess === n ? 'btn-main' : ''}`} disabled={guess !== null && guess !== n} onClick={() => setGuess(n)}>{n}</button>
            ))}
          </div>
          {guess !== null && (
            <p className={`pop mt-3 font-bold ${guess === hits.length ? 'text-ok' : 'text-gap'}`}>
              {guess === hits.length ? 'Correct!' : `Not quite. It has ${hits.length}.`}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

const QUIZ = [
  ['“We need a contact form.”', 'The contact form', 'Confirmed', 'It is stated in plain words.'],
  ['“Make it look modern.”', 'The design', 'Unclear', '“Modern” means different things to different people.'],
  ['“Build us a website.”', 'The budget', 'Missing', 'The message says nothing about money.'],
  ['“No online payments for now.”', 'Online payments', 'Unclear', 'BriefReady flags a nearby “no” so you check it.'],
  ['“I’ll send the photos.”', 'Who provides photos', 'Confirmed', 'The client says they will.'],
  ['“Please launch it soon.”', 'The deadline', 'Unclear', '“Soon” is not a date.'],
]

function LabelGame() {
  const [n, setN] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const done = n === QUIZ.length
  const choose = (label) => {
    const right = label === QUIZ[n][2]
    setPicked(label)
    setScore(score + (right ? 1 : 0))
    setStreak(right ? streak + 1 : 0)
  }
  const restart = () => { setN(0); setPicked(null); setScore(0); setStreak(0) }

  return (
    <div className="sheet p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-xl">Guess the label</h3>
        <span className="text-sm font-semibold">Score {score}{streak > 1 && `, ${streak} in a row`}</span>
      </div>
      {done ? (
        <div className="pop mt-4">
          <p className="text-3xl font-bold">{score} out of {QUIZ.length}</p>
          <p className="mt-1 text-sm text-soft">{score === QUIZ.length ? 'You read clients like a pro.' : 'This is why every point shows its proof.'}</p>
          <button className="btn btn-main mt-4" onClick={restart}>Play again</button>
        </div>
      ) : (
        <div key={n} className="pop" aria-live="polite">
          <p className="mt-4 text-lg">{QUIZ[n][0]}</p>
          <p className="text-sm text-soft">{QUIZ[n][1]} is…</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {['Confirmed', 'Unclear', 'Missing'].map((label) => (
              <button key={label} className={`btn ${picked === label ? 'btn-main' : ''}`} disabled={picked !== null && picked !== label} onClick={() => picked === null && choose(label)}>{label}</button>
            ))}
          </div>
          {picked && (
            <>
              <p className={`mt-3 text-sm font-bold ${picked === QUIZ[n][2] ? 'text-ok' : 'text-gap'}`}>
                {picked === QUIZ[n][2] ? 'Correct.' : `It is ${QUIZ[n][2]}.`} <span className="font-normal text-ink">{QUIZ[n][3]}</span>
              </p>
              <button className="link mt-3" onClick={() => { setN(n + 1); setPicked(null) }}>{n + 1 === QUIZ.length ? 'See my score' : 'Next question'}</button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

function Playground() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-12">
      <h2 className="text-2xl">Can you spot the guesswork?</h2>
      <div className="mt-4 grid items-start gap-6 md:grid-cols-2">
        <DiceGame />
        <LabelGame />
      </div>
    </section>
  )
}
