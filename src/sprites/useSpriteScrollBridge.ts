import { useEffect, useRef } from 'react'
import { SPRITE_SYSTEM_CONFIG } from './registry'
import { SpriteScrollSnapshot } from './types'

const HORIZONTAL_BREAKPOINT_PX = 810
const PANEL_COUNT = 8

interface UseSpriteScrollBridgeOptions {
  /** Optional ref to the sticky horizontal track element (`ResumeSections` 680vh track). */
  horizontalTrackRef?: React.RefObject<HTMLElement | null>
  /**
   * Callback invoked inside requestAnimationFrame whenever scroll progress updates.
   * Deliberately callback-based so consumers mutate DOM refs directly with zero React re-renders.
   */
  onUpdate: (snapshot: SpriteScrollSnapshot) => void
  /** Disables listeners and RAF loop when false (e.g. reduced motion or user toggle off). */
  enabled?: boolean
  /** Override idle delay (ms) after scrolling stops before `isScrolling` becomes false. */
  idleDelayMs?: number
}

/**
 * Tracks real portfolio scroll progress without interfering with Framer Motion or WebGL loops.
 *
 * - On desktop/tablet (`>= 810px`): measures progress directly along the `#insights` sticky
 *   horizontal stage track (or the supplied `horizontalTrackRef`).
 * - On mobile (`< 810px`): tracks normalized vertical document scroll progress.
 */
export function useSpriteScrollBridge({
  horizontalTrackRef,
  onUpdate,
  enabled = true,
  idleDelayMs = SPRITE_SYSTEM_CONFIG.scrollIdleDelayMs,
}: UseSpriteScrollBridgeOptions): void {
  const onUpdateRef = useRef(onUpdate)
  onUpdateRef.current = onUpdate

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return

    let rafId = 0
    let lastTime = performance.now()
    let lastProgress = 0
    let lastScrollY = window.scrollY
    let lastDirection: 1 | -1 = 1
    let lastMotionTime = 0
    let initialized = false

    const computeSnapshot = (now: number): SpriteScrollSnapshot => {
      const isDesktopOrTablet = window.innerWidth >= HORIZONTAL_BREAKPOINT_PX
      const trackEl =
        horizontalTrackRef?.current ??
        (isDesktopOrTablet ? document.getElementById('insights') : null)

      let progress = 0
      let mode: SpriteScrollSnapshot['mode'] = 'vertical-mobile'
      let activePanelIndex: number | null = null
      let region: SpriteScrollSnapshot['region'] = 'hero'

      const currentScrollY = window.scrollY

      if (isDesktopOrTablet && trackEl) {
        const rect = trackEl.getBoundingClientRect()
        const scrollable = Math.max(1, trackEl.offsetHeight - window.innerHeight)

        if (rect.top > 120) {
          region = 'hero'
          progress = 0
          activePanelIndex = null
        } else if (rect.bottom < window.innerHeight - 120) {
          region = 'contact'
          progress = 1
          activePanelIndex = PANEL_COUNT - 1
        } else {
          region = 'stage'
          progress = Math.max(0, Math.min(1, -rect.top / scrollable))
          activePanelIndex = Math.min(
            PANEL_COUNT - 1,
            Math.max(0, Math.round(progress * (PANEL_COUNT - 1)))
          )
        }
        mode = 'horizontal-stage'
      } else {
        const docScrollable = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        )
        progress = Math.max(0, Math.min(1, currentScrollY / docScrollable))
        mode = 'vertical-mobile'
        region = progress < 0.08 ? 'hero' : progress > 0.88 ? 'contact' : 'stage'
        activePanelIndex = null
      }

      const dt = Math.max(0.001, (now - lastTime) / 1000)
      const stageDelta = initialized ? progress - lastProgress : 0
      const scrollDeltaY = initialized ? currentScrollY - lastScrollY : 0
      const velocity = stageDelta / dt

      if (Math.abs(scrollDeltaY) > 0.5 || Math.abs(stageDelta) > 0.0002) {
        lastDirection =
          Math.abs(stageDelta) > 0.0002
            ? stageDelta > 0
              ? 1
              : -1
            : scrollDeltaY > 0
              ? 1
              : -1
        lastMotionTime = now
      }

      const isScrolling = initialized && now - lastMotionTime < idleDelayMs

      initialized = true
      lastTime = now
      lastProgress = progress
      lastScrollY = currentScrollY

      return {
        progress,
        velocity,
        direction: lastDirection,
        isScrolling,
        mode,
        activePanelIndex,
        region,
      }
    }

    const scheduleTick = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame((now) => {
        rafId = 0
        const snap = computeSnapshot(now)
        onUpdateRef.current(snap)
        if (snap.isScrolling) {
          scheduleTick()
        }
      })
    }

    // Emit initial resting state immediately
    onUpdateRef.current(computeSnapshot(performance.now()))

    window.addEventListener('scroll', scheduleTick, { passive: true })
    window.addEventListener('resize', scheduleTick, { passive: true })

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
      window.removeEventListener('scroll', scheduleTick)
      window.removeEventListener('resize', scheduleTick)
    }
  }, [enabled, horizontalTrackRef, idleDelayMs])
}
