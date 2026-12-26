import DOMPurify from 'dompurify'
import { marked } from 'marked'

export const renderMarkdown = (source: string) =>
  DOMPurify.sanitize(marked.parse(source, { async: false, gfm: true, breaks: true }))

/** Returns the link only when it is a web address, so stored text can never run as a script URL. */
export function safeUrl(value: string): string | undefined {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined
  } catch {
    return undefined
  }
}
