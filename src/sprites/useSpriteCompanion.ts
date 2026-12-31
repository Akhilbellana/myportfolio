import { useCallback, useEffect, useRef, useState } from 'react'
import {
  SECTION_CONTEXT_ANIMATIONS,
  SPRITE_ASSETS,
  SPRITE_SYSTEM_CONFIG,
  isAnimationReady,
} from './registry'
import { CompanionState, PortfolioSectionId } from './types'

const REACTION_LINES = ['ZAP!', 'BOING!', 'WHOOSH!', '⚡', 'NICE!', 'ZOOM!'] as const

const KONAMI_SEQUENCE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
] as const

function readStoredPreference(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const raw = window.localStorage.getItem(SPRITE_SYSTEM_CONFIG.storageKey)
    if (raw === null) return true
    return raw === 'true'
  } catch {
    return true
  }
}

function writeStoredPreference(enabled: boolean): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(SPRITE_SYSTEM_CONFIG.storageKey, String(enabled))
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

function useReducedMotionPreference(): boolean {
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

interface UseSpriteCompanionOptions {
  activeSection?: PortfolioSectionId | null
  onTriggerEasterEgg?: () => void
  onJumpPhysics?: () => void
}

/**
 * Companion state machine and interaction controller.
 *
 * - Smoothly transitions idle <-> run from scroll activity.
 * - Single tap triggers jump physics + electric burst with strict re-entrancy lock.
 * - Double-tap (or classic Konami arrows) summons the hidden Fire Golem Easter egg.
 * - Respects `prefers-reduced-motion` and persisted user toggle.
 */
export function useSpriteCompanion({
  activeSection = null,
  onTriggerEasterEgg,
  onJumpPhysics,
}: UseSpriteCompanionOptions = {}) {
  const prefersReducedMotion = useReducedMotionPreference()
  const [userEnabled, setUserEnabled] = useState<boolean>(readStoredPreference)
  const [baseState, setBaseState] = useState<'idle' | 'run'>('idle')
  const [actionState, setActionState] = useState<CompanionState | null>(null)
  const [fxActive, setFxActive] = useState<boolean>(false)
  const [reactionText, setReactionText] = useState<string | null>(null)

  const interactionLockedRef = useRef(false)
  const cooldownTimerRef = useRef<number | null>(null)
  const reactionTimerRef = useRef<number | null>(null)
  const clickTimestampsRef = useRef<number[]>([])
  const reactionIdxRef = useRef(0)
  const konamiIdxRef = useRef(0)

  const onTriggerEasterEggRef = useRef(onTriggerEasterEgg)
  onTriggerEasterEggRef.current = onTriggerEasterEgg
  const onJumpPhysicsRef = useRef(onJumpPhysics)
  onJumpPhysicsRef.current = onJumpPhysics

  const clearTimers = useCallback(() => {
    if (cooldownTimerRef.current !== null) {
      window.clearTimeout(cooldownTimerRef.current)
      cooldownTimerRef.current = null
    }
    if (reactionTimerRef.current !== null) {
      window.clearTimeout(reactionTimerRef.current)
      reactionTimerRef.current = null
    }
  }, [])

  useEffect(() => clearTimers, [clearTimers])

  // Secret Konami arrow sequence listener (ignored inside inputs/textareas)
  useEffect(() => {
    if (!userEnabled || prefersReducedMotion) return
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return
      }
      const expected = KONAMI_SEQUENCE[konamiIdxRef.current]
      if (e.key === expected) {
        konamiIdxRef.current += 1
        if (konamiIdxRef.current === KONAMI_SEQUENCE.length) {
          konamiIdxRef.current = 0
          onTriggerEasterEggRef.current?.()
        }
      } else {
        konamiIdxRef.current = e.key === KONAMI_SEQUENCE[0] ? 1 : 0
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [prefersReducedMotion, userEnabled])

  const showReaction = useCallback((label: string, durationMs = 950) => {
    setReactionText(label)
    if (reactionTimerRef.current !== null) {
      window.clearTimeout(reactionTimerRef.current)
    }
    reactionTimerRef.current = window.setTimeout(() => {
      setReactionText(null)
      reactionTimerRef.current = null
    }, durationMs)
  }, [])

  const setEnabled = useCallback(
    (next: boolean) => {
      setUserEnabled(next)
      writeStoredPreference(next)
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('akhil-sprites-toggle', { detail: next }))
      }
      if (!next) {
        setActionState(null)
        setFxActive(false)
        setReactionText(null)
        interactionLockedRef.current = false
        clearTimers()
      }
    },
    [clearTimers]
  )

  const toggleEnabled = useCallback(() => {
    setEnabled(!userEnabled)
  }, [setEnabled, userEnabled])

  const setScrolling = useCallback((scrolling: boolean) => {
    setBaseState((prev) => {
      const next = scrolling ? 'run' : 'idle'
      return prev === next ? prev : next
    })
  }, [])

  const setOverrideState = useCallback((state: CompanionState | null) => {
    setActionState(state)
  }, [])

  const resolveEffectiveState = useCallback((): CompanionState => {
    const companion = SPRITE_ASSETS.companion
    if (actionState && isAnimationReady(companion, companion.animations[actionState])) {
      return actionState
    }
    if (baseState === 'run' && isAnimationReady(companion, companion.animations.run)) {
      return 'run'
    }
    if (activeSection) {
      const contextual = SECTION_CONTEXT_ANIMATIONS[activeSection]
      if (contextual && isAnimationReady(companion, companion.animations[contextual])) {
        return contextual
      }
    }
    return 'idle'
  }, [actionState, activeSection, baseState])

  const releaseInteraction = useCallback(() => {
    setActionState(null)
    if (cooldownTimerRef.current !== null) {
      window.clearTimeout(cooldownTimerRef.current)
    }
    cooldownTimerRef.current = window.setTimeout(() => {
      interactionLockedRef.current = false
      cooldownTimerRef.current = null
    }, SPRITE_SYSTEM_CONFIG.interactionCooldownMs)
  }, [])

  const handleFxComplete = useCallback(() => {
    setFxActive(false)
  }, [])

  const triggerClickInteraction = useCallback(() => {
    if (!userEnabled || prefersReducedMotion) return

    const now = performance.now()
    const windowMs = SPRITE_SYSTEM_CONFIG.easterEggWindowMs
    const recent = clickTimestampsRef.current.filter((t) => now - t < windowMs)
    recent.push(now)
    clickTimestampsRef.current = recent

    if (recent.length >= SPRITE_SYSTEM_CONFIG.easterEggTriggerClicks) {
      clickTimestampsRef.current = []
      showReaction('BOSS!!', 1200)
      onTriggerEasterEggRef.current?.()
      return
    }

    if (interactionLockedRef.current) return

    interactionLockedRef.current = true
    const line = REACTION_LINES[reactionIdxRef.current % REACTION_LINES.length]
    reactionIdxRef.current += 1
    showReaction(line, 760)
    setFxActive(true)
    setActionState('double-jump')
    onJumpPhysicsRef.current?.()
  }, [prefersReducedMotion, showReaction, userEnabled])

  return {
    enabled: userEnabled && !prefersReducedMotion,
    userEnabled,
    prefersReducedMotion,
    activeState: resolveEffectiveState(),
    fxActive,
    reactionText,
    setEnabled,
    toggleEnabled,
    setScrolling,
    setOverrideState,
    showReaction,
    triggerClickInteraction,
    releaseInteraction,
    handleFxComplete,
  }
}
