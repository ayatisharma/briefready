import { CATEGORIES, categoryState, isActive, isFound, openConflicts, statusOf, vagueHits } from './rules.js'

// Conflicts first, then gaps that block work, then preferences.
const ORDER = ['deadline', 'content', 'done', 'pages', 'features', 'design', 'budget']

export function buildQuestions(review) {
  const out = []
  const covered = new Set()
  for (const c of openConflicts(review)) {
    out.push({ id: c.id, why: 'Possible conflict', text: c.question })
    c.itemIds.forEach((id) => covered.add(review.items.find((i) => i.id === id).category))
  }
  for (const id of ORDER) {
    const category = CATEGORIES.find((c) => c.id === id)
    const state = categoryState(id, review)
    if (covered.has(id) || !['missing', 'unclear'].includes(state.status)) continue
    const fromItem = state.items.map((i) => i.followUp).find(Boolean)
    out.push({
      id,
      why: `${category.name}: ${state.status}`,
      text: fromItem || category.question,
    })
  }
  for (const item of review.items) {
    if (!isActive(item) || !isFound(item) || item.category !== 'other') continue
    if (statusOf(item, review) === 'unclear')
      out.push({ id: item.id, why: 'Unclear point', text: `When you say “${item.quote}”, what exactly do you mean?` })
  }
  if (review.mode === 'rules') {
    for (const term of new Set(vagueHits(review.docs[0]).map((h) => h.term)))
      out.push({ id: `v-${term}`, why: 'Vague word', text: `What do you mean by “${term}”?` })
  }
  return out
}

// Brief text is the client's own words or your own marked edits, never model wording.
export function buildBrief(review) {
  const sections = [
    { id: 'other', name: 'Project' },
    ...CATEGORIES,
  ].map(({ id, name }) => {
    const lines = []
    const note = review.notes[id]
    for (const item of review.items) {
      if (item.category !== id || !isActive(item)) continue
      const status = statusOf(item, review)
      if (item.edited) lines.push({ text: item.edited, mark: 'edited by you' })
      else if (item.yours) lines.push({ text: item.label, mark: 'added by you' })
      else if (status === 'confirmed') {
        const span = item.occurrences[item.chosen]
        const text = review.docs[item.doc].slice(span.start, span.end)
        if (!lines.some((l) => l.text === text)) lines.push({ text, quoted: true })
      }
    }
    if (note?.text) lines.push({ text: note.text, mark: 'added by you' })
    if (note?.notApplicable) lines.push({ text: 'Not applicable', mark: 'marked by you' })
    const state = id === 'other' ? null : categoryState(id, review)
    if (!lines.length || (state && ['missing', 'unclear'].includes(state.status)))
      lines.push({ text: 'To be confirmed', open: true })
    return { id, name, lines }
  })
  return sections
}

export const briefToText = (sections) =>
  [
    'PROJECT BRIEF (draft, not a legal contract)',
    ...sections.map(
      (s) =>
        `${s.name}\n${s.lines
          .map((l) => `- ${l.quoted ? `“${l.text}”` : l.text}${l.mark ? ` (${l.mark})` : ''}`)
          .join('\n')}`,
    ),
  ].join('\n\n')

export const questionsToText = (list) =>
  `A few questions before I start:\n\n${list.map((q, i) => `${i + 1}. ${q.text}`).join('\n')}`
