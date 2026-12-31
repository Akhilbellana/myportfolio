import React, { useCallback, useEffect, useRef, useState } from 'react'
import { SPRITE_ASSETS, isAnimationReady } from './registry'
import { SpriteRenderer } from './SpriteRenderer'
import { EncounterPhase } from './types'

export interface LavaGolemEncounterProps {
  /** Monotonically incremented when the user triggers the Easter egg sequence. */
  triggerCount: number
  /** Disables the encounter (e.g. prefers-reduced-motion or user toggled off). */
  disabled?: boolean
  /** Callback when the encounter starts/finishes so the companion can react. */
  onPhaseChange?: (phase: EncounterPhase) => void
  /** Display height for the Golem sprite in CSS pixels. */
  golemHeight?: number
}

/**
 * Isolated non-blocking mini-boss encounter Easter egg.
 *
 * Sequence:
 *   hidden -> appearing (portal puff) -> attacking (hovering fire golem + mono banner)
 *          -> impact (vertical lightning strike + electric burst + micro jolt)
 *          -> disappearing (vanish puff) -> hidden
 *
 * Cleans up all timers on unmount and never blocks portfolio navigation.
 */
export const LavaGolemEncounter: React.FC<LavaGolemEncounterProps> = ({
  triggerCount,
  disabled = false,
  onPhaseChange,
  golemHeight = 96,
}) => {
  const [phase, setPhase] = useState<EncounterPhase>('hidden')
  const [showPortal, setShowPortal] = useState<'appear' | 'disappear' | null>(null)
  const [showStrike, setShowStrike] = useState(false)
  const [showBurst, setShowBurst] = useState(false)
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 810 : false
  )

  const timersRef = useRef<number[]>([])
  const lastHandledTriggerRef = useRef(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const onPhaseChangeRef = useRef(onPhaseChange)
  onPhaseChangeRef.current = onPhaseChange

  const golemAsset = SPRITE_ASSETS['lava-golem']
  const fxAsset = SPRITE_ASSETS['electric-fx']
  const portalAsset = SPRITE_ASSETS['portal-fx']
  const canShowGolem = isAnimationReady(golemAsset, golemAsset.animations.attack)
  const canShowBurst = isAnimationReady(fxAsset, fxAsset.animations.burst)
  const canShowStrike = isAnimationReady(fxAsset, fxAsset.animations.strike)
  const canShowPortal = isAnimationReady(portalAsset, portalAsset.animations.appear)

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }, [])

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 810)
    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      window.removeEventListener('resize', onResize)
      clearAllTimers()
    }
  }, [clearAllTimers])

  const updatePhase = useCallback((next: EncounterPhase) => {
    setPhase(next)
    onPhaseChangeRef.current?.(next)
  }, [])

  const triggerMicroShake = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    const offsets = [-6, 6, -4, 4, -2, 2, 0]
    offsets.forEach((dx, i) => {
      timersRef.current.push(
        window.setTimeout(() => {
          if (containerRef.current) {
            containerRef.current.style.transform = `translate3d(${dx}px, ${i % 2 === 0 ? -2 : 2}px, 0)`
          }
        }, i * 38)
      )
    })
  }, [])

  useEffect(() => {
    if (disabled || !canShowGolem) return
    if (triggerCount === 0 || triggerCount === lastHandledTriggerRef.current) return
    if (phase !== 'hidden') return

    lastHandledTriggerRef.current = triggerCount
    clearAllTimers()

    // 1. Portal pop-in
    updatePhase('appearing')
    setShowPortal(canShowPortal ? 'appear' : null)
    setShowStrike(false)
    setShowBurst(false)

    // 2. Fire Golem hovers menacingly
    timersRef.current.push(
      window.setTimeout(() => {
        setShowPortal(null)
        updatePhase('attacking')
      }, 400)
    )

    // 3. Lightning bolt slams down + impact burst + micro shake (held long enough to savor)
    timersRef.current.push(
      window.setTimeout(() => {
        updatePhase('impact')
        setShowStrike(canShowStrike)
        setShowBurst(canShowBurst)
        triggerMicroShake()
      }, 1500)
    )

    // 4. Vanish puff
    timersRef.current.push(
      window.setTimeout(() => {
        setShowStrike(false)
        setShowBurst(false)
        setShowPortal(canShowPortal ? 'disappear' : null)
        updatePhase('disappearing')
      }, 2700)
    )

    // 5. Full cleanup back to hidden
    timersRef.current.push(
      window.setTimeout(() => {
        setShowPortal(null)
        updatePhase('hidden')
      }, 3200)
    )
  }, [
    canShowBurst,
    canShowGolem,
    canShowPortal,
    canShowStrike,
    clearAllTimers,
    disabled,
    phase,
    triggerCount,
    triggerMicroShake,
    updatePhase,
  ])

  if (phase === 'hidden' || disabled || !canShowGolem) {
    return null
  }

  const effectiveGolemHeight = isMobile ? Math.round(golemHeight * 0.78) : golemHeight
  const showGolemBody = phase === 'attacking' || phase === 'impact'

  return (
    <div
      ref={containerRef}
      aria-live="polite"
      style={{
        position: 'fixed',
        right: isMobile ? 16 : 32,
        bottom: isMobile ? 54 : 88,
        zIndex: 14,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
      }}
    >
      {/* Retro Gobo-styled boss status pill */}
      <div
        className="gobo-kicker-type"
        style={{
          color: phase === 'impact' ? '#9fd7ff' : '#ff9a70',
          border: `1px solid ${phase === 'impact' ? 'rgba(159,215,255,0.45)' : 'rgba(255,154,112,0.45)'}`,
          background: 'rgba(11, 10, 15, 0.88)',
          padding: '3px 8px',
          borderRadius: 3,
          fontSize: 10,
          letterSpacing: '0.08em',
          opacity: phase === 'disappearing' ? 0 : 1,
          transition: 'opacity 0.2s ease, color 0.15s ease, border-color 0.15s ease',
        }}
      >
        {phase === 'impact'
          ? '[ ⚡ CRITICAL HIT ]'
          : phase === 'disappearing'
            ? '[ DEFEATED ]'
            : '[ FIRE GOLEM ]'}
      </div>

      {/* Stage area */}
      <div
        style={{
          position: 'relative',
          width: effectiveGolemHeight + 24,
          height: effectiveGolemHeight + 16,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}
      >
        {/* Subtle ember ground glow */}
        {showGolemBody && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              bottom: -2,
              left: '50%',
              transform: 'translateX(-50%)',
              width: effectiveGolemHeight * 0.78,
              height: 14,
              borderRadius: '50%',
              background:
                phase === 'impact'
                  ? 'radial-gradient(closest-side, rgba(159,215,255,0.55), transparent)'
                  : 'radial-gradient(closest-side, rgba(255,120,40,0.42), transparent)',
              filter: 'blur(4px)',
            }}
          />
        )}

        {/* Fire Golem sprite */}
        {showGolemBody && (
          <div
            style={{
              animation:
                phase === 'attacking'
                  ? 'spriteGolemHover 0.9s ease-in-out infinite alternate'
                  : undefined,
              filter:
                phase === 'impact'
                  ? 'brightness(1.9) drop-shadow(0 0 12px rgba(159,215,255,0.9))'
                  : 'drop-shadow(0 4px 10px rgba(255,100,20,0.35))',
              transition: 'filter 0.12s ease',
            }}
          >
            <SpriteRenderer
              asset={golemAsset}
              animation={golemAsset.animations.attack}
              displayHeight={effectiveGolemHeight}
              speedMultiplier={phase === 'impact' ? 1.8 : 1}
            />
          </div>
        )}

        {/* Portal pop-in / vanish puff */}
        {showPortal && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: -14,
              transform: 'translateX(-50%)',
              pointerEvents: 'none',
            }}
          >
            <SpriteRenderer
              asset={portalAsset}
              animation={portalAsset.animations[showPortal]}
              displayHeight={Math.round(effectiveGolemHeight * 1.45)}
            />
          </div>
        )}

        {/* Vertical lightning strike slamming down */}
        {showStrike && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: -10,
              transform: 'translateX(-50%)',
              pointerEvents: 'none',
            }}
          >
            <SpriteRenderer
              asset={fxAsset}
              animation={fxAsset.animations.strike}
              displayHeight={Math.round(effectiveGolemHeight * 2.5)}
              onComplete={() => setShowStrike(false)}
            />
          </div>
        )}

        {/* Electric impact burst */}
        {showBurst && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '45%',
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
            }}
          >
            <SpriteRenderer
              asset={fxAsset}
              animation={fxAsset.animations.burst}
              displayHeight={Math.round(effectiveGolemHeight * 1.65)}
              onComplete={() => setShowBurst(false)}
            />
          </div>
        )}
      </div>
    </div>
  )
}
