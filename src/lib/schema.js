import { z } from 'zod'
import { TYPES } from './rules.js'

const item = z.object({
  type: z.enum(TYPES),
  category: z.enum(['pages', 'features', 'content', 'design', 'deadline', 'budget', 'done', 'other']),
  label: z.string().min(1),
  quote: z.string().min(1),
  context: z.string().optional(),
  ambiguous: z.boolean().optional(),
  note: z.string().optional(),
  stillNeeded: z.string().optional(),
  followUp: z.string().optional(),
})

export const extractSchema = z.object({
  items: z.array(item),
  conflicts: z.array(z.object({ aQuote: z.string(), bQuote: z.string(), question: z.string() })).default([]),
})

export const replySchema = z.object({
  changes: z.array(item.extend({ replacesQuotes: z.array(z.string()).default([]) })),
})
