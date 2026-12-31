import React, { useCallback, useEffect, useRef, useState } from 'react'
import { SPRITE_SYSTEM_CONFIG } from '../registry'
import { SpriteScrollSnapshot } from '../types'
import { useSpriteScrollBridge } from '../useSpriteScrollBridge'
import { CharacterSelector } from './CharacterSelector'
import { computeCompanionLaneX } from './positioning'
import { SonicStripClip } from './roster'
import { useSonicCharacterSelection } from './useSonicCompanion'

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches)
    setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduced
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

const StripPlayer: React.FC<{
  clip: SonicStripClip
  displayHeight: number
  direction: 1 | -1
  paused: boolean
}> = ({ clip, displayHeight, direction, paused }) => {
  const elRef = useRef<HTMLSpanElement>(null)
  const scale = displayHeight / clip.frameHeight
  const displayWidth = Math.round(clip.frameWidth * scale)
  const bgW = Math.round(clip.sheetWidth * scale)
  const bgH = Math.round(clip.sheetHeight * scale)

  useEffect(() => {
    const el = elRef.current
    if (!el) return
    const setFrame = (idx: number) => {
      el.style.backgroundPosition = `${-Math.round(idx * clip.frameWidth * scale)}px 0px`
    }
    setFrame(0)
    if (paused || clip.frameCount <= 1 || clip.fps <= 0) return

    let rafId = 0
    let frame = 0
    let acc = 0
    let last = performance.now()
    const stepMs = 1000 / clip.fps

    const tick = (now: number) => {
      const dt = Math.min(80, Math.max(0, now - last))
      last = now
      acc += dt
      while (acc >= stepMs) {
        acc -= stepMs
        frame = (frame + 1) % clip.frameCount
        setFrame(frame)
      }
      rafId = window.requestAnimationFrame(tick)
    }
    rafId = window.requestAnimationFrame(tick)
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [clip, paused, scale])

  return (
    <span
      ref={elRef}
      aria-hidden="true"
      style={{
        display: 'block',
        width: displayWidth,
        height: displayHeight,
        backgroundImage: `url(${clip.src})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${bgW}px ${bgH}px`,
        imageRendering: 'pixelated',
        transform: direction === -1 ? 'scaleX(-1)' : undefined,
        transformOrigin: 'center center',
        pointerEvents: 'none',
        userSelect: 'none',
      }}
    />
  )
}

export interface SonicCompanionOverlayProps {
  horizontalTrackRef?: React.RefObject<HTMLElement | null>
  hidden?: boolean
  /** Shared enabled flag controlled by the existing `[ ⚡ ON / OFF ]` toggle pill. */
  enabled?: boolean
}

/**
 * Independent opposite-side Sonic roster companion + compact bottom character selector.
 *
 * - Runs strictly on the LEFT lane opposite Virtual Guy (RIGHT lane).
 * - Multi-frame animated Idle / Run / Sprint peel-out for Classic Sonic.
 * - Smooth running lean, bob/hover, glow, and horizontal flip for every extracted roster character.
 * - Persists selected character in localStorage across page refreshes.
 */
export const SonicCompanionOverlay: React.FC<SonicCompanionOverlayProps> = ({
  horizontalTrackRef,
  hidden = false,
  enabled: enabledProp,
}) => {
  const prefersReducedMotion = useReducedMotion()
  const { selectedId, character, selectCharacter } = useSonicCharacterSelection()

  const anchorRef = useRef<HTMLDivElement>(null)
  const motionRef = useRef<HTMLDivElement>(null)
  const lastXRef = useRef<number | null>(null)
  const lastDirRef = useRef<1 | -1>(1)
  const lastRegionRef = useRef<SpriteScrollSnapshot['region']>('hero')
  const lastScrollingRef = useRef<boolean>(false)
  const lastSprintingRef = useRef<boolean>(false)
  const bobRafRef = useRef<number>(0)

  const [direction, setDirection] = useState<1 | -1>(1)
  const [isScrolling, setIsScrolling] = useState(false)
  const [isSprinting, setIsSprinting] = useState(false)
  const [region, setRegion] = useState<SpriteScrollSnapshot['region']>('hero')
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 810 : false
  )
  const [isTablet, setIsTablet] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 810 && window.innerWidth < 1200 : false
  )
  const [storedEnabled, setStoredEnabled] = useState<boolean>(readSpritesEnabled)

  const isEnabled = (enabledProp ?? storedEnabled) && !prefersReducedMotion

  const displayHeight = isMobile ? 42 : 54

  useEffect(() => {
    const onResize = () => {
      lastXRef.current = null
      setIsMobile(window.innerWidth < 810)
      setIsTablet(window.innerWidth >= 810 && window.innerWidth < 1200)
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === SPRITE_SYSTEM_CONFIG.storageKey) {
        setStoredEnabled(e.newValue === null ? true : e.newValue === 'true')
      }
    }
    window.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('storage', onStorage)
      if (bobRafRef.current) window.cancelAnimationFrame(bobRafRef.current)
    }
  }, [])

  // Natural smooth bob / lean motion for single-pose roster characters while scrolling
  useEffect(() => {
    const el = motionRef.current
    if (!el) return
    if (bobRafRef.current) {
      window.cancelAnimationFrame(bobRafRef.current)
      bobRafRef.current = 0
    }
    if (prefersReducedMotion || character.motionStyle === 'run-cycle') {
      el.style.transform = 'translate3d(0, 0, 0) rotate(0deg)'
      return
    }
    if (!isScrolling) {
      el.style.transform = 'translate3d(0, 0, 0) rotate(0deg)'
      return
    }

    const start = performance.now()
    const tick = (now: number) => {
      const t = (now - start) / 1000
      let y = 0
      let rot = 0
      if (character.motionStyle === 'hover-glide') {
        y = -5 + Math.sin(t * 10) * 3.5
        rot = direction * 8
      } else if (character.motionStyle === 'float-glow') {
        y = -6 + Math.sin(t * 7) * 4
        rot = direction * 6
      } else {
        // speed-dash
        y = -Math.abs(Math.sin(t * 16)) * 6
        rot = direction * 11
      }
      el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotate(${rot}deg)`
      bobRafRef.current = window.requestAnimationFrame(tick)
    }
    bobRafRef.current = window.requestAnimationFrame(tick)
    return () => {
      if (bobRafRef.current) {
        window.cancelAnimationFrame(bobRafRef.current)
        bobRafRef.current = 0
      }
    }
  }, [character.motionStyle, direction, isScrolling, prefersReducedMotion])

  const handleScrollUpdate = useCallback(
    (snapshot: SpriteScrollSnapshot) => {
      const anchor = anchorRef.current
      if (anchor) {
        const targetX = computeCompanionLaneX('left', snapshot, window.innerWidth, displayHeight)
        if (lastXRef.current === null) {
          lastXRef.current = targetX
        } else {
          lastXRef.current += (targetX - lastXRef.current) * 0.35
        }
        anchor.style.transform = `translate3d(${lastXRef.current.toFixed(1)}px, 0, 0)`
      }

      if (snapshot.direction !== lastDirRef.current) {
        lastDirRef.current = snapshot.direction
        setDirection(snapshot.direction)
      }
      if (snapshot.region !== lastRegionRef.current) {
        lastRegionRef.current = snapshot.region
        setRegion(snapshot.region)
      }
      if (snapshot.isScrolling !== lastScrollingRef.current) {
        lastScrollingRef.current = snapshot.isScrolling
        setIsScrolling(snapshot.isScrolling)
      }
      const sprinting = snapshot.isScrolling && Math.abs(snapshot.velocity) > 0.28
      if (sprinting !== lastSprintingRef.current) {
        lastSprintingRef.current = sprinting
        setIsSprinting(sprinting)
      }
    },
    [displayHeight]
  )

  useSpriteScrollBridge({
    horizontalTrackRef,
    onUpdate: handleScrollUpdate,
    enabled: isEnabled && !hidden,
  })

  if (hidden || (enabledProp === false) || (!storedEnabled && enabledProp === undefined)) {
    return null
  }

  const activeClip =
    character.motionStyle === 'run-cycle'
      ? isSprinting && character.sprint
        ? character.sprint
        : isScrolling && character.run
          ? character.run
          : character.idle
      : undefined

  // On desktop Hero, park cleanly above the bottom-left headline block so zero text is obscured
  const bottomPx = isMobile
    ? region === 'hero'
      ? 222
      : 46
    : region === 'hero'
      ? 236
      : isTablet
        ? 86
        : 48

  return (
    <>
      <div
        aria-label={`${character.name} companion layer`}
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: bottomPx,
          height: displayHeight + 20,
          zIndex: 15,
          pointerEvents: 'none',
          overflow: 'visible',
          transition: 'bottom 0.3s cubic-bezier(0.22, 0.31, 0, 1)',
        }}
      >
        <div
          ref={anchorRef}
          style={{
            position: 'absolute',
            left: 0,
            bottom: 0,
            willChange: 'transform',
            pointerEvents: 'none',
            transition: 'transform 0.12s linear',
          }}
        >
          {/* Grounded shadow */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '50%',
              bottom: -2,
              width: Math.round(displayHeight * 0.6),
              height: 7,
              borderRadius: '50%',
              background: `radial-gradient(closest-side, rgba(0, 0, 0, 0.72), ${character.accent}22 65%, transparent)`,
              transform: 'translateX(-50%)',
              opacity: isScrolling ? 0.36 : 0.5,
              transition: 'opacity 0.2s ease',
            }}
          />

          <div
            ref={motionRef}
            style={{
              position: 'relative',
              transformOrigin: 'center bottom',
              willChange: 'transform',
              transition: isScrolling ? undefined : 'transform 0.2s ease',
              filter: isScrolling
                ? `drop-shadow(0 0 8px ${character.accent}88)`
                : `drop-shadow(0 2px 6px rgba(0, 0, 0, 0.5))`,
            }}
          >
            {activeClip ? (
              <StripPlayer
                clip={activeClip}
                displayHeight={displayHeight}
                direction={direction}
                paused={prefersReducedMotion}
              />
            ) : (
              character.poseSrc && (
                <img
                  src={character.poseSrc}
                  alt=""
                  aria-hidden="true"
                  width={Math.round(
                    ((character.poseWidth ?? 44) / (character.poseHeight ?? 48)) * displayHeight
                  )}
                  height={displayHeight}
                  draggable={false}
                  style={{
                    display: 'block',
                    width: Math.round(
                      ((character.poseWidth ?? 44) / (character.poseHeight ?? 48)) * displayHeight
                    ),
                    height: displayHeight,
                    objectFit: 'contain',
                    imageRendering: 'pixelated',
                    transform: direction === -1 ? 'scaleX(-1)' : undefined,
                    transformOrigin: 'center center',
                    pointerEvents: 'none',
                    userSelect: 'none',
                  }}
                />
              )
            )}
          </div>
        </div>
      </div>

      {/* Compact dark bottom character selector */}
      <CharacterSelector
        selectedId={selectedId}
        onSelect={selectCharacter}
        isMobile={isMobile}
        isTablet={isTablet}
        region={region}
        hidden={hidden}
      />
    </>
  )
}
