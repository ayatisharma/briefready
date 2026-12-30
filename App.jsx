import { useState } from 'react'
import { extract, DEMO } from './lib/api.js'
import { createReview, statusOf, categoryState, isActive, CATEGORIES } from './lib/rules.js'
import PasteScreen from './components/PasteScreen.jsx'
import SourcePane from './components/SourcePane.jsx'
import PointsTab from './components/PointsTab.jsx'
import { BriefTab, ChecklistTab } from './components/BriefTab.jsx'
import QuestionsTab, { questionList } from './components/QuestionsTab.jsx'
import ReplyTab from './components/ReplyTab.jsx'
import { Readiness, ThemeToggle, HowItWorks, Filters } from './components/Extras.jsx'

const TABS = { Points: PointsTab, Brief: BriefTab, Checklist: ChecklistTab, Questions: QuestionsTab, Reply: ReplyTab }

export default function App() {
  const [review, setReview] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('Points')
  const [active, setActive] = useState(null)
  const [filter, setFilter] = useState(null)

  // Components change a copy of the review, so React sees a new object.
  const update = (change) =>
    setReview((old) => {
      const next = structuredClone(old)
      change(next)
      return next
    })

  async function read(text) {
    setBusy(true)
    setError('')
    try {
      const result = await extract(text)
      setReview({ ...createReview(text, result), ticked: {}, reworded: {}, skipped: [], added: [] })
      setTab('Points')
      setActive(null)
      setFilter(null)
      window.scrollTo(0, 0)
    } catch {
      setError('Something went wrong while reading the message. Try again.')
    }
    setBusy(false)
  }

  function pick(id) {
    setTab('Points')
    setActive(id)
    setFilter(null)
    setTimeout(() => document.getElementById(`card-${id}`)?.scrollIntoView({ block: 'nearest' }))
  }

  const Panel = TABS[tab]
  const counts = review && {
    confirmed: review.items.filter((i) => isActive(i) && statusOf(i, review) === 'confirmed').length,
    unclear: review.items.filter((i) => isActive(i) && statusOf(i, review) === 'unclear').length,
    missing: CATEGORIES.filter((c) => categoryState(c.id, review).status === 'missing').length,
  }

  return (
    <>
      <header className="border-b-2 border-ink bg-sheet">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <span className="font-display text-2xl font-bold">BriefReady</span>
          <div className="ml-auto flex items-center gap-3">
          {!review && DEMO && <span className="text-sm text-soft">Demo mode</span>}
          <ThemeToggle />
          {review && (
            <button className="btn" onClick={() => window.confirm('Start over? This review will be lost.') && setReview(null)}>
              New message
            </button>
          )}
          </div>
        </div>
      </header>

      {!review ? (
        <>
          {error && <p role="alert" className="mx-auto mt-4 max-w-6xl px-4 text-gap">{error}</p>}
          <PasteScreen onRead={read} busy={busy} />
          <HowItWorks />
        </>
      ) : (
        <main className="mx-auto max-w-6xl px-4 py-5">
          {review.mode === 'rules' && (
            <p role="alert" className="mb-4 rounded-md border-2 border-warn bg-warn-bg p-3 text-sm">
              <strong>Rules-only mode.</strong> {review.notice} Vague words are flagged and you tick the checklist. No points are pulled out and conflicts are not checked.
            </p>
          )}
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <SourcePane review={review} active={active} onPick={pick} />
            <div className="min-w-0">
              {review.mode !== 'rules' && (
                <Filters counts={counts} value={filter} onChange={(f) => { setFilter(f); setTab('Points') }} />
              )}
              <Readiness review={review} />
              <nav className="mb-4 flex gap-1 overflow-x-auto border-b-2 border-ink" aria-label="Review sections">
                {Object.keys(TABS).map((name) => (
                  <button
                    key={name}
                    aria-current={tab === name ? 'page' : undefined}
                    className={`cursor-pointer whitespace-nowrap rounded-t-md px-3 py-2 text-sm font-semibold ${tab === name ? 'bg-ink text-sheet' : 'hover:bg-marker'}`}
                    onClick={() => setTab(name)}
                  >
                    {name}{name === 'Questions' && ` (${questionList(review).send.length})`}
                  </button>
                ))}
              </nav>
              <Panel review={review} update={update} active={active} setActive={setActive} filter={filter} />
            </div>
          </div>
        </main>
      )}
    </>
  )
}
