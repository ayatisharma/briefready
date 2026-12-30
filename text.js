// Normalise spacing, quotes and punctuation, remembering where each kept character came from.
function normalise(text) {
  let out = ''
  const map = []
  for (let i = 0; i < text.length; i++) {
    const c = text[i].toLowerCase()
    if (c === '’' || c === "'" || c === '‘') continue
    if (/[\p{L}\p{N}]/u.test(c)) {
      out += c[0]
      map.push(i)
    } else if (out && !out.endsWith(' ')) {
      out += ' '
      map.push(i)
    }
  }
  return { out, map }
}

export const sameText = (a, b) => normalise(a).out.trim() === normalise(b).out.trim()

/** Every whole-word position of `quote` in `text`, as offsets into the original string. */
export function findQuote(text, quote) {
  const hay = normalise(text)
  const needle = normalise(quote || '').out.trim()
  const found = []
  if (!needle) return found
  const padded = ` ${hay.out} `
  let at = padded.indexOf(` ${needle} `)
  while (at !== -1) {
    found.push({ start: hay.map[at], end: hay.map[at + needle.length - 1] + 1 })
    at = padded.indexOf(` ${needle} `, at + 1)
  }
  return found
}

export function sentences(text) {
  const out = []
  const re = /[^.!?\n]+(?:[.!?]+(?!\S)|[.!?](?=\S)[^.!?\n]*)*[.!?]*/g
  for (const m of text.matchAll(re)) {
    const lead = m[0].length - m[0].trimStart().length
    const body = m[0].trim()
    if (body) out.push({ start: m.index + lead, end: m.index + lead + body.length, text: body })
  }
  return out
}

export const overlaps = (a, b) => a.start < b.end && b.start < a.end
