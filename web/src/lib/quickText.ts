const LINK = /https?:\/\/\S+/

export interface Parsed {
  company: string
  position: string
  url: string
}

/** Reads "Company, position https://link". Only the first comma separates, positions may contain more. */
export function parseQuickText(text: string): Parsed {
  const url = text.match(LINK)?.[0] ?? ''
  const rest = text.replace(LINK, ' ').replace(/\s+/g, ' ').trim()
  const comma = rest.indexOf(',')
  return {
    company: (comma === -1 ? rest : rest.slice(0, comma)).trim(),
    position: comma === -1 ? '' : rest.slice(comma + 1).trim().replace(/,$/, ''),
    url,
  }
}

export const isLink = (text: string) => /^https?:\/\/\S+$/.test(text.trim())
