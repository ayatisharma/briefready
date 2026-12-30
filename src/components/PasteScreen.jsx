import { useState } from 'react'
import { mask } from '../lib/mask.js'
import { SAMPLES } from '../lib/demo.js'
import { DEMO } from '../lib/api.js'
import { VagueHint, HeroDemo } from './Extras.jsx'

const LIMIT = 4000

export default function PasteScreen({ onRead, busy }) {
  const [text, setText] = useState('')
  const [agreed, setAgreed] = useState(false)
  const { masked, emails, phones } = mask(text)
  const hidden = emails + phones

  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-4 py-8 lg:grid-cols-[5fr_6fr] lg:py-14">
      <section>
        <h1 className="text-balance text-4xl leading-tight sm:text-5xl">
          <span className="title-mark">A brief that shows its proof</span>
        </h1>
        <p className="mt-5 max-w-md text-lg text-soft">
          Paste a client’s message. See what they really said, what is open to guessing, and what to ask before you start.
        </p>
        <HeroDemo />
      </section>

      <form
        className="sheet self-start p-5"
        onSubmit={(e) => {
          e.preventDefault()
          onRead(masked.trim())
        }}
      >
        <label htmlFor="request" className="font-display text-xl font-semibold">Client’s message</label>
        <textarea
          id="request"
          className="field mt-3 min-h-56 resize-y border-l-4 border-l-margin text-base leading-7"
          placeholder="Build a modern website quickly…"
          maxLength={LIMIT}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="mt-1 flex flex-wrap justify-between gap-2 text-xs text-soft">
          <span>English, small website requests</span>
          <span>{text.length} of {LIMIT} characters</span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span>Try a made-up one:</span>
          {SAMPLES.map((s) => (
            <button type="button" key={s.id} className="link" onClick={() => setText(s.text)}>{s.name}</button>
          ))}
        </div>

        <VagueHint text={masked} />

        {hidden > 0 && (
          <div className="mt-4 rounded-md bg-marker/40 p-3 text-sm">
            <p className="font-semibold">{emails} email and {phones} phone number hidden before sending:</p>
            <p className="mt-1 whitespace-pre-wrap">{masked}</p>
          </div>
        )}

        <label className="mt-4 flex gap-3 text-sm">
          <input type="checkbox" className="mt-1 size-4 accent-ink" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          <span>
            {DEMO
              ? 'Demo mode: nothing leaves your browser. When the AI is connected, text will go to Google’s Gemini API.'
              : 'I understand this text goes to Google’s Gemini API. On the free tier, Google may use it and reviewers may read it.'}{' '}
            Only emails and phone numbers are hidden, so use made-up messages.
          </span>
        </label>

        <button className="btn btn-main mt-4 w-full py-3 text-base" disabled={!text.trim() || !agreed || busy}>
          {busy ? 'Reading…' : 'Check this message'}
        </button>
      </form>
    </main>
  )
}
