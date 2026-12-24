const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const SUFFIXES: Record<number, string> = { 1: 'st', 2: 'nd', 3: 'rd' }

function ordinal(day: number): string {
  const isTeen = day >= 11 && day <= 13
  return `${day}${(!isTeen && SUFFIXES[day % 10]) || 'th'}`
}

/** "2026-11-10" → "Nov 10th, 2026". Splits the text rather than using Date, which can shift the day by timezone */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  const name = MONTHS[month - 1]
  return name && day ? `${name} ${ordinal(day)}, ${year}` : iso
}
