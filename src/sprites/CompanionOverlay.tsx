import React, { useCallback, useEffect, useRef, useState } from 'react'
import { SPRITE_ASSETS, SPRITE_SYSTEM_CONFIG, isAssetReady } from './registry'
import { LavaGolemEncounter } from './LavaGolemEncounter'
import { SpriteRenderer } from './SpriteRenderer'
import { EncounterPhase, PortfolioSectionId, SpriteScrollSnapshot } from './types'
import { useSpriteCompanion } from './useSpriteCompanion'
import { useSpriteScrollBridge } from './useSpriteScrollBridge'
import { SonicCompanionOverlay, computeCompanionLaneX } from './sonic'

const PANEL_SECTION_IDS: PortfolioSectionId[] = [
  'about-me',
  'education',
  'projects',
  'skills',
  'coursework',
  'certifications',
  'achievements',
  'coding-profiles',
]

function getCompanionHeight(): number {
  if (typeof window === 'undefined') return SPRITE_SYSTEM_CONFIG.companionHeight.desktop
  if (window.innerWidth < 810) return SPRITE_SYSTEM_CONFIG.companionHeight.mobile
  if (window.innerWidth < 1200) return SPRITE_SYSTEM_CONFIG.companionHeight.tablet
  return SPRITE_SYSTEM_CONFIG.companionHeight.desktop
}

export interface CompanionOverlayProps {
  /** Ref to the sticky horizontal stage track (`ResumeSections` 680vh track). */
  horizontalTrackRef?: React.RefObject<HTMLElement | null>
  /** Hides the companion cleanly when modal drawers or menus are open. */
  hidden?: boolean
}

/**
 * Interactive retro companion overlay designed specifically for the Gobo portfolio layout.
 *
 * - Runs smoothly along the horizontal resume timeline (`bottom: 48px` on desktop/tablet)
 *   above the bottom panel nav bar — never blocking headlines, cards, or GlassCube.
 * - On Hero, parks gracefully on the right side above the bottom arch so the Hero headline
 *   and centered GlassCube remain 100% unobstructed.
 * - Updates X position, jump arc (parabolic gravity), squash/stretch, and shadow directly
 *   via DOM refs inside `requestAnimationFrame` (zero per-frame React re-renders).
 */
export const CompanionOverlay: React.FC<CompanionOverlayProps> = ({
  horizontalTrackRef,
  hidden = false,
}) => {
  const trackAnchorRef = useRef<HTMLDivElement>(null)
  const jumpBodyRef = useRef<HTMLDivElement>(null)
  const shadowRef = useRef<HTMLDivElement>(null)
  const jumpRafRef = useRef<number>(0)
  const isJumpingRef = useRef(false)
  const lastXRef = useRef<number | null>(null)
  const targetXRef = useRef<number>(0)
  const lastDirectionRef = useRef<1 | -1>(1)
  const lastPanelRef = useRef<number | null>(null)
  const lastRegionRef = useRef<SpriteScrollSnapshot['region']>('hero')

  const [direction, setDirection] = useState<1 | -1>(1)
  const [activeSection, setActiveSection] = useState<PortfolioSectionId | null>(null)
  const [encounterTriggerCount, setEncounterTriggerCount] = useState(0)
  const [displayHeight, setDisplayHeight] = useState<number>(getCompanionHeight)
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 810 : false
  )
  const [isTabletViewport, setIsTabletViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 810 && window.innerWidth < 1200 : false
  )
  const [region, setRegion] = useState<SpriteScrollSnapshot['region']>('hero')
  const [hovered, setHovered] = useState(false)

  const companionAsset = SPRITE_ASSETS.companion
  const fxAsset = SPRITE_ASSETS['electric-fx']
  const hasCompanionAsset = isAssetReady(companionAsset)

  useEffect(() => {
    const onResize = () => {
      lastXRef.current = null
      setDisplayHeight(getCompanionHeight())
      setIsMobileViewport(window.innerWidth < 810)
      setIsTabletViewport(window.innerWidth >= 810 && window.innerWidth < 1200)
    }
    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      window.removeEventListener('resize', onResize)
      if (jumpRafRef.current) window.cancelAnimationFrame(jumpRafRef.current)
    }
  }, [])

  // Parabolic jump arc + subtle squash-and-stretch mutated directly on DOM refs
  const runJumpPhysics = useCallback(
    (onDone?: () => void) => {
      if (isJumpingRef.current) return
      isJumpingRef.current = true
      if (jumpRafRef.current) window.cancelAnimationFrame(jumpRafRef.current)

      const durationMs = 520
      const peakHeightPx = isMobileViewport ? 44 : 62
      const startTime = performance.now()
      let switchedToFall = false

      const tick = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs)
        // Smooth parabola: 4t(1-t) peaks at 1.0 when t = 0.5
        const heightNorm = 4 * t * (1 - t)
        const y = -heightNorm * peakHeightPx

        if (!switchedToFall && t > 0.62) {
          switchedToFall = true
          setOverrideRef.current('fall')
        }

        // Subtle squash on takeoff/landing, slight stretch at ascent
        let sx = 1
        let sy = 1
        if (t < 0.14) {
          const p = t / 0.14
          sx = 1 + (1 - p) * 0.14
          sy = 1 - (1 - p) * 0.14
        } else if (t > 0.86) {
          const p = (t - 0.86) / 0.14
          const bounce = Math.sin(p * Math.PI)
          sx = 1 + bounce * 0.16
          sy = 1 - bounce * 0.14
        } else {
          sx = 0.96
          sy = 1.06
        }

        if (jumpBodyRef.current) {
          jumpBodyRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`
        }
        if (shadowRef.current) {
          const s = 1 - heightNorm * 0.45
          shadowRef.current.style.transform = `translateX(-50%) scaleX(${s.toFixed(3)})`
          shadowRef.current.style.opacity = (0.48 - heightNorm * 0.3).toFixed(2)
        }

        if (t < 1) {
          jumpRafRef.current = window.requestAnimationFrame(tick)
        } else {
          jumpRafRef.current = 0
          isJumpingRef.current = false
          if (jumpBodyRef.current) {
            jumpBodyRef.current.style.transform = 'translate3d(0, 0, 0) scale(1, 1)'
          }
          if (shadowRef.current) {
            shadowRef.current.style.transform = 'translateX(-50%) scaleX(1)'
            shadowRef.current.style.opacity = '0.48'
          }
          onDone?.()
        }
      }

      jumpRafRef.current = window.requestAnimationFrame(tick)
    },
    [isMobileViewport]
  )

  const releaseRef = useRef<() => void>(() => {})
  const setOverrideRef = useRef<(state: 'idle' | 'run' | 'jump' | 'double-jump' | 'fall' | 'hit' | null) => void>(() => {})

  const {
    enabled,
    userEnabled,
    prefersReducedMotion,
    activeState,
    fxActive,
    reactionText,
    toggleEnabled,
    setScrolling,
    setOverrideState,
    showReaction,
    triggerClickInteraction,
    releaseInteraction,
    handleFxComplete,
  } = useSpriteCompanion({
    activeSection,
    onTriggerEasterEgg: () => setEncounterTriggerCount((n) => n + 1),
    onJumpPhysics: () => runJumpPhysics(() => releaseRef.current()),
  })

  releaseRef.current = releaseInteraction
  setOverrideRef.current = setOverrideState

  const handleEncounterPhase = useCallback(
    (phase: EncounterPhase) => {
      if (phase === 'appearing' || phase === 'attacking') {
        setOverrideState('hit')
      } else if (phase === 'impact') {
        setOverrideState('double-jump')
        runJumpPhysics()
      } else if (phase === 'disappearing') {
        showReaction('GG! +100XP', 1300)
        setOverrideState('double-jump')
        runJumpPhysics()
      } else {
        setOverrideState(null)
      }
    },
    [runJumpPhysics, setOverrideState, showReaction]
  )

  const handleScrollUpdate = useCallback(
    (snapshot: SpriteScrollSnapshot) => {
      const anchor = trackAnchorRef.current
      if (anchor) {
        const targetX = computeCompanionLaneX('right', snapshot, window.innerWidth, displayHeight)
        targetXRef.current = targetX
        if (lastXRef.current === null) {
          lastXRef.current = targetX
        } else {
          lastXRef.current += (targetX - lastXRef.current) * 0.35
        }
        anchor.style.transform = `translate3d(${lastXRef.current.toFixed(1)}px, 0, 0)`
      }

      if (snapshot.direction !== lastDirectionRef.current) {
        lastDirectionRef.current = snapshot.direction
        setDirection(snapshot.direction)
      }

      if (snapshot.activePanelIndex !== lastPanelRef.current) {
        lastPanelRef.current = snapshot.activePanelIndex
        setActiveSection(
          snapshot.activePanelIndex !== null
            ? PANEL_SECTION_IDS[snapshot.activePanelIndex] ?? null
            : null
        )
      }

      if (snapshot.region !== lastRegionRef.current) {
        lastRegionRef.current = snapshot.region
        setRegion(snapshot.region)
      }

      setScrolling(snapshot.isScrolling)
    },
    [displayHeight, setScrolling]
  )

  useSpriteScrollBridge({
    horizontalTrackRef,
    onUpdate: handleScrollUpdate,
    enabled: hasCompanionAsset && enabled && !hidden,
  })

  if (!hasCompanionAsset || hidden) {
    return null
  }

  const activeAnimation =
    companionAsset.animations[activeState] ?? companionAsset.animations.idle

  return (
    <>
      <style>{`
        @keyframes spriteGolemHover {
          from { transform: translateY(0px); }
          to { transform: translateY(-7px); }
        }
        @keyframes spriteBubblePop {
          0% { opacity: 0; transform: translate(-50%, 6px) scale(0.86); }
          20% { opacity: 1; transform: translate(-50%, 0px) scale(1); }
          80% { opacity: 1; transform: translate(-50%, -4px) scale(1); }
          100% { opacity: 0; transform: translate(-50%, -10px) scale(0.95); }
        }
      `}</style>

      {/* Subtle Gobo-native companion toggle pill (bottom-right corner) */}
      {!prefersReducedMotion && (
        <button
          type="button"
          onClick={toggleEnabled}
          aria-pressed={userEnabled}
          title={userEnabled ? 'Hide sprite companion' : 'Show sprite companion'}
          className="gobo-kicker-type"
          style={{
            position: 'fixed',
            right: isMobileViewport ? 12 : 248,
            bottom: isMobileViewport ? 10 : 17,
            zIndex: 16,
            background: 'rgba(11, 10, 15, 0.72)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: 3,
            padding: '3px 7px',
            fontSize: 9.5,
            letterSpacing: '0.06em',
            color: userEnabled ? '#9fd7ff' : '#8e8d94',
            opacity: userEnabled ? 0.55 : 0.45,
            cursor: 'pointer',
            transition: 'opacity 0.2s ease, border-color 0.2s ease',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            backdropFilter: 'blur(4px)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '1'
            e.currentTarget.style.borderColor = 'rgba(159, 215, 255, 0.45)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = userEnabled ? '0.55' : '0.45'
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)'
          }}
        >
          <span>{userEnabled ? '[ ⚡ ON ]' : '[ ⚡ OFF ]'}</span>
        </button>
      )}

      {userEnabled && (
        <div
          aria-label="Interactive portfolio companion layer"
          style={{
            position: 'fixed',
            left: 0,
            right: 0,
            bottom: isMobileViewport
              ? region === 'hero'
                ? 222
                : 46
              : region === 'stage' && isTabletViewport
                ? 86
                : 48,
            transition: 'bottom 0.3s cubic-bezier(0.22, 0.31, 0, 1)',
            height: displayHeight + 28,
            zIndex: 15,
            pointerEvents: 'none',
            overflow: 'visible',
          }}
        >
          <div
            ref={trackAnchorRef}
            style={{
              position: 'absolute',
              left: 0,
              bottom: 0,
              willChange: 'transform',
              pointerEvents: 'none',
              transition: 'transform 0.12s linear',
            }}
          >
            {/* Grounded soft contact shadow */}
            <div
              ref={shadowRef}
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: '50%',
                bottom: -2,
                width: Math.round(displayHeight * 0.62),
                height: 7,
                borderRadius: '50%',
                background:
                  'radial-gradient(closest-side, rgba(0, 0, 0, 0.72), rgba(159, 215, 255, 0.12) 60%, transparent)',
                transform: 'translateX(-50%) scaleX(1)',
                opacity: 0.48,
                pointerEvents: 'none',
              }}
            />

            {/* Jump / reaction body wrapper */}
            <div
              ref={jumpBodyRef}
              style={{
                position: 'relative',
                display: 'inline-block',
                transformOrigin: 'center bottom',
                willChange: 'transform',
              }}
            >
              {/* Playful micro reaction / hover hint */}
              {(reactionText || (hovered && !prefersReducedMotion)) && (
                <div
                  aria-hidden="true"
                  className="gobo-kicker-type"
                  style={{
                    position: 'absolute',
                    left: '50%',
                    bottom: displayHeight + 8,
                    transform: 'translateX(-50%)',
                    whiteSpace: 'nowrap',
                    fontSize: 9.5,
                    letterSpacing: '0.07em',
                    color: reactionText ? '#9fd7ff' : '#f3f3f1',
                    background: 'rgba(11, 10, 15, 0.88)',
                    border: `1px solid ${reactionText ? 'rgba(159, 215, 255, 0.5)' : 'rgba(255, 255, 255, 0.18)'}`,
                    borderRadius: 3,
                    padding: '2px 6px',
                    pointerEvents: 'none',
                    animation: reactionText ? 'spriteBubblePop 0.78s ease forwards' : undefined,
                  }}
                >
                  {reactionText ?? 'CLICK ME'}
                </div>
              )}

              <button
                type="button"
                onClick={triggerClickInteraction}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                aria-label="Interact with Virtual Guy companion — tap to jump, double-tap for a surprise"
                style={{
                  background: 'none',
                  border: 0,
                  padding: 0,
                  margin: 0,
                  cursor: 'pointer',
                  touchAction: 'manipulation',
                  pointerEvents: 'auto',
                  display: 'block',
                  filter:
                    activeState === 'run'
                      ? 'drop-shadow(0 0 6px rgba(159, 215, 255, 0.35))'
                      : 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.45))',
                }}
              >
                <SpriteRenderer
                  asset={companionAsset}
                  animation={activeAnimation}
                  displayHeight={displayHeight}
                  direction={direction}
                  speedMultiplier={SPRITE_SYSTEM_CONFIG.speedMultiplier}
                  paused={prefersReducedMotion}
                />
              </button>

              {/* Click electric burst FX */}
              {fxActive && (
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '48%',
                    transform: 'translate(-50%, -50%)',
                    pointerEvents: 'none',
                  }}
                >
                  <SpriteRenderer
                    asset={fxAsset}
                    animation={fxAsset.animations.burst}
                    displayHeight={Math.round(displayHeight * 1.95)}
                    onComplete={handleFxComplete}
                  />
                </div>
              )}
            </div>
          </div>

          <LavaGolemEncounter
            triggerCount={encounterTriggerCount}
            disabled={prefersReducedMotion}
            onPhaseChange={handleEncounterPhase}
          />
        </div>
      )}

      <SonicCompanionOverlay
        horizontalTrackRef={horizontalTrackRef}
        hidden={hidden}
        enabled={userEnabled}
      />
    </>
  )
}
