const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi
// A run of digits with optional spaces, dots, dashes or brackets. Only masked at 10+ digits,
// so dates, prices and page counts stay readable.
const PHONE = /\+?\(?\d(?:[\d ().-]{7,}\d)/g

export function mask(text) {
  let emails = 0
  let phones = 0
  const masked = text
    .replace(EMAIL, () => (emails++, '[email hidden]'))
    .replace(PHONE, (m) => (m.replace(/\D/g, '').length >= 10 ? (phones++, '[phone hidden]') : m))
  return { masked, emails, phones }
}
