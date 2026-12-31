import { SpriteScrollSnapshot } from '../types'

/**
 * Shared non-overlapping horizontal lane calculator for BOTH companions:
 * - Left lane  (Sonic roster companion): stays strictly inside `[margin, leftMax]`
 * - Center gap (compact character selector): open clear zone on desktop/tablet
 * - Right lane (Virtual Guy companion): stays strictly inside `[rightMin, vw - margin - size]`
 *
 * Guarantees the two companions and the centered selector never collide at any viewport width.
 */
export function computeCompanionLaneX(
  side: 'left' | 'right',
  snapshot: SpriteScrollSnapshot,
  viewportWidth: number,
  spriteSize: number
): number {
  const isMobile = viewportWidth < 810
  const margin = isMobile ? 12 : 28
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

  if (isMobile) {
    if (snapshot.region === 'hero') {
      return side === 'left'
        ? margin
        : Math.max(margin, viewportWidth - margin - spriteSize)
    }
    const leftMin = margin
    const leftMax = Math.max(leftMin, Math.floor(viewportWidth * 0.32) - spriteSize)
    const rightMin = Math.min(
      viewportWidth - margin - spriteSize,
      Math.ceil(viewportWidth * 0.68)
    )
    const rightMax = Math.max(rightMin, viewportWidth - margin - spriteSize)
    return side === 'left'
      ? clamp(leftMin + snapshot.progress * (leftMax - leftMin), leftMin, leftMax)
      : clamp(rightMin + snapshot.progress * (rightMax - rightMin), rightMin, rightMax)
  }

  // Desktop / Tablet (>= 810px): reserve clean open center for the 8-icon character selector
  const selectorHalfClear = viewportWidth >= 1100 ? 185 : 155
  const centerX = viewportWidth / 2

  const leftMin = margin
  const leftMax = Math.max(leftMin, Math.floor(centerX - selectorHalfClear - spriteSize))
  const rightMin = Math.min(
    viewportWidth - margin - spriteSize,
    Math.ceil(centerX + selectorHalfClear)
  )
  const rightMax = Math.max(rightMin, viewportWidth - margin - spriteSize)

  if (snapshot.region === 'hero') {
    return side === 'left'
      ? leftMin
      : Math.max(rightMin, viewportWidth - margin - spriteSize - 80)
  }

  if (snapshot.region === 'contact') {
    return side === 'left'
      ? leftMin
      : Math.max(rightMin, viewportWidth - margin - spriteSize - 24)
  }

  // Stage horizontal scroll: both companions run smoothly inside their opposite lanes
  if (side === 'left') {
    return clamp(leftMin + snapshot.progress * (leftMax - leftMin), leftMin, leftMax)
  }
  return clamp(rightMin + snapshot.progress * (rightMax - rightMin), rightMin, rightMax)
}
