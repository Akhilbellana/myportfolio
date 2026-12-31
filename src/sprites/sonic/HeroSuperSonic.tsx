import React, { useEffect, useRef, useState } from 'react'
import { SPRITE_SYSTEM_CONFIG } from '../registry'
import { computeHeroStripGeo, stripState } from '../../utils/stripState'

const SUPER_SONIC_SRC = '/sprites/sonic/super-sonic.png'
const SPRITE_H = 50
const SPRITE_W = Math.round((44 / 48) * SPRITE_H)

const smoothstep = (e0: number, e1: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}

function readSpritesEnabled(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const raw = window.localStorage.getItem(SPRITE_SYSTEM_CONFIG.storageKey)
    return raw === null ? true : raw === 'true'
  } catch {
    return true
  }
}

/**
 * Super Sonic runner cruising directly along the upper edge of the Hero WebGL curved card strip
 * (matching the user's marked top-edge track).
 *
 * - Strictly scoped to Hero (`#top`); never appears over About Me, Projects, or Contact.
 * - Responds in real time to `stripState.pos` inside `requestAnimationFrame` (zero React re-renders).
 * - Runs in the OPPOSITE direction to card scroll movement:
 *   - Cards moving left (`deltaPos > 0`)  -> Super Sonic flips right (`scaleX(1)`) and sprints right.
 *   - Cards moving right (`deltaPos < 0`) -> Super Sonic flips left (`scaleX(-1)`) and sprints left.
 * - Follows the subtle 3D bend curve of `WorkStrip` near the left/right viewport edges.
 */
export const HeroSuperSonic: React.FC = () => {
  const runnerRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const trailRef = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState<boolean>(readSpritesEnabled)
  const [isDesktopOrTablet, setIsDesktopOrTablet] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 810 : true
  )

  useEffect(() => {
    const onResize = () => setIsDesktopOrTablet(window.innerWidth >= 810)
    const onToggle = (ev: Event) => {
      const detail = (ev as CustomEvent<boolean>).detail
      setEnabled(Boolean(detail))
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === SPRITE_SYSTEM_CONFIG.storageKey) {
        setEnabled(e.newValue === null ? true : e.newValue === 'true')
      }
    }
    window.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('akhil-sprites-toggle', onToggle)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('akhil-sprites-toggle', onToggle)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  useEffect(() => {
    if (!enabled || !isDesktopOrTablet) return
    const runner = runnerRef.current
    const body = bodyRef.current
    const img = imgRef.current
    const trail = trailRef.current
    if (!runner || !body || !img || !trail) return

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    let rafId = 0
    let lastTime = performance.now()
    let prevPos = stripState.pos
    let x = Math.max(40, window.innerWidth * 0.42)
    let dir: 1 | -1 = 1
    let smoothSpeed = 0

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now

      const geo =
        stripState.geo && !stripState.geo.vert
          ? stripState.geo
          : {
              W: window.innerWidth,
              H: window.innerHeight,
              ...computeHeroStripGeo(window.innerWidth, window.innerHeight),
              vert: false,
            }

      const W = Math.max(320, geo.W)
      const S = geo.S
      const CY = geo.CY
      const labH = (S * 64) / 512

      // Track real horizontal delta from the Hero WebGL card strip
      const rawDelta = stripState.pos - prevPos
      prevPos = stripState.pos

      // Cards move LEFT when stripState.pos increases -> Super Sonic sprints RIGHT (opposite direction!)
      if (Math.abs(rawDelta) > 0.08) {
        dir = rawDelta > 0 ? 1 : -1
      }

      const instSpeed = Math.abs(rawDelta) / dt
      smoothSpeed += (Math.min(900, instSpeed) - smoothSpeed) * Math.min(1, dt * 10)

      if (!reduced) {
        // Move opposite to card drift, wrapping seamlessly along the visible top edge
        x += rawDelta * 1.15
        const minX = 16
        const maxX = W - SPRITE_W - 16
        const span = Math.max(1, maxX - minX)
        while (x > maxX) x -= span
        while (x < minX) x += span
      }

      // Compute exact Y along the top curved edge matching WorkStrip's BEND_CFG.desk
      const centerX = x + SPRITE_W * 0.5
      const hw = W * 0.5
      const u = (centerX - hw) / Math.max(1, hw)
      const a = Math.abs(u)
      const sg = u < 0 ? -1 : 1
      const t = smoothstep(0.6, 1.0, a)
      const curveLiftPx = -sg * S * 0.19 * t * t

      // Base line: right on top of the card top edge & label band (matching the orange sketch!)
      const baseTopY = CY - S * 0.5 - labH * 0.92 - SPRITE_H + 8
      const y = baseTopY + curveLiftPx

      const speedNorm = Math.min(1, smoothSpeed / 220)
      const hoverY = reduced ? 0 : Math.sin((now / 1000) * (6 + speedNorm * 10)) * (2.5 + speedNorm * 3)
      const leanDeg = reduced ? 0 : dir * (6 + speedNorm * 14)

      runner.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + hoverY).toFixed(1)}px, 0)`
      body.style.transform = `rotate(${leanDeg.toFixed(1)}deg)`
      img.style.transform = dir === -1 ? 'scaleX(-1)' : 'scaleX(1)'

      // Subtle golden speed-trail aligned behind Super Sonic's facing direction
      trail.style.opacity = reduced ? '0' : (0.18 + speedNorm * 0.62).toFixed(2)
      trail.style.transform = `translateX(${dir === 1 ? -18 : 18}px) scaleX(${(0.6 + speedNorm * 0.9).toFixed(2)})`

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [enabled, isDesktopOrTablet])

  if (!enabled || !isDesktopOrTablet) return null

  return (
    <div
      data-hero-supersonic="1"
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 3,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <div
        ref={runnerRef}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: SPRITE_W,
          height: SPRITE_H,
          willChange: 'transform',
        }}
      >
        {/* Subtle golden speed streak trail */}
        <div
          ref={trailRef}
          style={{
            position: 'absolute',
            left: '50%',
            top: '56%',
            width: 34,
            height: 8,
            marginLeft: -17,
            marginTop: -4,
            borderRadius: '50%',
            background: 'radial-gradient(closest-side, rgba(255, 216, 77, 0.72), transparent)',
            filter: 'blur(3px)',
            opacity: 0.25,
            pointerEvents: 'none',
          }}
        />

        <div
          ref={bodyRef}
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            transformOrigin: 'center bottom',
            willChange: 'transform',
            filter: 'drop-shadow(0 0 8px rgba(255, 216, 77, 0.55))',
          }}
        >
          <img
            ref={imgRef}
            src={SUPER_SONIC_SRC}
            alt=""
            width={SPRITE_W}
            height={SPRITE_H}
            draggable={false}
            style={{
              display: 'block',
              width: SPRITE_W,
              height: SPRITE_H,
              objectFit: 'contain',
              imageRendering: 'pixelated',
              transformOrigin: 'center center',
              userSelect: 'none',
              pointerEvents: 'none',
            }}
          />
        </div>
      </div>
    </div>
  )
}
