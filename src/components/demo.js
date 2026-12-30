// Made-up messages with hand-written results, so the interface works without a backend.
export const SAMPLES = [
  {
    id: 'bakery',
    name: 'Bakery website',
    text: 'Build a modern website for our bakery quickly. We need an online menu and a contact form. I’ll send photos. Keep it to one page. Add a separate gallery page too.',
    result: {
      items: [
        { type: 'deliverable', category: 'other', label: 'Bakery website', quote: 'website for our bakery' },
        { type: 'feature', category: 'features', label: 'Online menu', quote: 'an online menu and a contact form' },
        { type: 'feature', category: 'features', label: 'Contact form', quote: 'a contact form' },
        { type: 'responsibility', category: 'content', label: 'Client supplies photos', quote: 'I’ll send photos', stillNeeded: 'Who writes the text', followUp: 'Who will write the menu and page text?' },
        { type: 'constraint', category: 'design', label: 'Design style', quote: 'a modern website' },
        { type: 'date', category: 'deadline', label: 'Deadline', quote: 'quickly' },
        { type: 'constraint', category: 'pages', label: 'One page', quote: 'Keep it to one page' },
        { type: 'deliverable', category: 'pages', label: 'Separate gallery page', quote: 'a separate gallery page' },
      ],
      conflicts: [
        { aQuote: 'one page', bQuote: 'a separate gallery page', question: 'Should the gallery be a section on the one page, or a second page?' },
      ],
    },
    reply: {
      text: 'Make the gallery a section on the same page. We need it live by 20 January. My sister will write the menu and page text.',
      changes: [
        { type: 'constraint', category: 'pages', label: 'One page with a gallery section', quote: 'the gallery a section on the same page', replacesQuotes: ['Keep it to one page', 'a separate gallery page'] },
        { type: 'date', category: 'deadline', label: 'Live by 20 January', quote: 'live by 20 January', replacesQuotes: ['quickly'] },
        { type: 'responsibility', category: 'content', label: 'Client side writes the text', quote: 'My sister will write the menu and page text', replacesQuotes: [] },
      ],
    },
  },
  {
    id: 'tuition',
    name: 'Tuition classes',
    text: 'Hi! I need a simple website for my tuition classes. No online payments for now. I want a contact form on the home page and a contact form on the fees page. It should launch before 15 March. You can reach me at demo@example.com. Thanks a lot!',
    result: {
      items: [
        { type: 'deliverable', category: 'other', label: 'Tuition classes website', quote: 'website for my tuition classes' },
        { type: 'constraint', category: 'design', label: 'Simple look', quote: 'a simple website' },
        { type: 'feature', category: 'features', label: 'Online payments', quote: 'online payments' },
        { type: 'feature', category: 'features', label: 'Contact form', quote: 'a contact form' },
        { type: 'deliverable', category: 'pages', label: 'Home page and fees page', quote: 'the home page and a contact form on the fees page' },
        { type: 'date', category: 'deadline', label: 'Launch date', quote: 'before 15 March' },
      ],
      conflicts: [],
    },
  },
]
