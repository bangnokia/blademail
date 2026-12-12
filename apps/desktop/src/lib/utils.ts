import type { Message } from '../mygo'
import { Desktop } from '../mygo'

export const checkAliveUrl = Desktop.checkLink
export const modifier = /Mac/.test(navigator.platform) ? '⌘' : 'Ctrl+'
export const tabs = ['Preview', 'Source', 'Headers', 'Links', 'Analysis'] as const

// A template is inert: inspecting links should not trigger images or one-time actions.
export function inspect(message: Message) {
  const template = document.createElement('template')
  template.innerHTML = message.html
  const links = new Set<string>()
  let magic = ''
  let missingAlt = 0
  template.content.querySelectorAll('a[href],img[src]').forEach((node) => {
    const anchor = node.matches('a')
    if (!anchor && !node.hasAttribute('alt')) missingAlt++
    const url = node.getAttribute(anchor ? 'href' : 'src')?.trim()
    if (!url || !/^https?:\/\//i.test(url)) return
    try {
      const parsed = new URL(url)
      if (parsed.username || parsed.password) return
      if (
        anchor &&
        !magic &&
        /reset|verify|magic[- ]?link|sign[- ]?in|log[- ]?in|activate|confirm/i.test(
          `${node.textContent} ${parsed.pathname}`
        )
      )
        magic = url
      links.add(url)
    } catch {
      /* Ignore incomplete links in development templates. */
    }
  })
  const text = `${message.subject} ${message.text || template.content.textContent}`.replace(/\s+/g, ' ')
  const code =
    /\b(?:otp|verification code|security code|passcode|one[- ]time (?:code|password)|login code|sign[- ]in code)\b\D{0,24}(\d{4,8})\b/i.exec(
      text
    )?.[1] ??
    /\b(\d{4,8})\b (?:is )?(?:your )?(?:verification code|otp|security code|passcode)\b/i.exec(text)?.[1] ??
    ''
  return { code, magic, missingAlt, links: [...links].map((url) => ({ url, status: 'pending' as const })) }
}

export function headers(raw: string) {
  return raw
    .split(/\r?\n\r?\n/, 1)[0]
    .replace(/\r?\n[ \t]+/g, ' ')
    .split(/\r?\n/)
    .flatMap((line) => {
      const split = line.indexOf(':')
      return split > 0 ? [{ name: line.slice(0, split), value: line.slice(split + 1).trim() }] : []
    })
}
