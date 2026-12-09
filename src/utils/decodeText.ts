export const GOBO_GLYPHS = 'ABCDEFGHJKLMNPRSTVWXYZ0123456789#%&*+=/<>'

export const GOBO_EASE = [0.22, 0.31, 0, 1] as const

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

interface DecodableElement extends HTMLElement {
  _decTimer?: number
  _origText?: string
  _lastText?: string
}

export function clearDecode(el: HTMLElement | null) {
  if (!el) return
  const d = el as DecodableElement
  if (d._decTimer) {
    window.clearInterval(d._decTimer)
    d._decTimer = undefined
  }
  if (d._origText != null && el.textContent === d._lastText) {
    el.textContent = d._origText
  }
  d._origText = undefined
}

export function decodeElementText(
  el: HTMLElement | null,
  targetText?: string,
  steps = 8,
  intervalMs = 70
) {
  if (!el) return
  if (prefersReducedMotion()) {
    if (targetText !== undefined) el.textContent = targetText
    return
  }
  clearDecode(el)
  const d = el as DecodableElement
  const text = targetText ?? el.textContent ?? ''
  d._origText = text
  d._lastText = text
  let step = 0
  d._decTimer = window.setInterval(() => {
    if (!el.isConnected || el.textContent !== d._lastText) {
      window.clearInterval(d._decTimer)
      d._origText = undefined
      return
    }
    step++
    const settled = Math.floor((step / steps) * text.length)
    d._lastText =
      step >= steps
        ? text
        : [...text]
            .map((ch, idx) =>
              ch === ' '
                ? ' '
                : idx < settled
                  ? ch
                  : GOBO_GLYPHS[Math.floor(Math.random() * GOBO_GLYPHS.length)]
            )
            .join('')
    el.textContent = d._lastText
    if (step >= steps) {
      window.clearInterval(d._decTimer)
      d._decTimer = undefined
      d._origText = undefined
    }
  }, intervalMs)
}

export function abbreviateStripTitle(title: string): string {
  return title
    .toUpperCase()
    .split(/\s+/)
    .map((w) => (w.length > 0 ? w[0] + w.slice(1).replace(/[AEIOU]/g, '') : ''))
    .join(' ')
}

