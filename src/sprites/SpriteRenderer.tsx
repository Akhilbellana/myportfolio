import React, { useEffect, useRef } from 'react'
import { isAnimationReady, resolveAnimationSrc } from './registry'
import {
  GifAnimationDef,
  SpriteAnimationDef,
  SpriteAssetEntry,
  SpriteSheetAnimationDef,
} from './types'

export interface SpriteRendererProps {
  /** Registry entry containing local path, format, and permission flags. */
  asset: SpriteAssetEntry<string>
  /** Verified animation clip definition from the registry. */
  animation: SpriteAnimationDef | undefined
  /** Desired display height in CSS pixels; width preserves exact frame aspect ratio. */
  displayHeight: number
  /** Horizontal movement direction: 1 (right/forward) or -1 (left/reverse). */
  direction?: 1 | -1
  /** Playback speed multiplier for sprite-sheet animations. */
  speedMultiplier?: number
  /** Pauses frame advancement (e.g. for prefers-reduced-motion). */
  paused?: boolean
  /** Invoked once when a non-looping animation completes. */
  onComplete?: () => void
  /** Accessible label when interactive; leave empty for decorative sprites. */
  alt?: string
  className?: string
  style?: React.CSSProperties
}

function getFrameCoords(def: SpriteSheetAnimationDef, frameIndex: number): { x: number; y: number } {
  const offsetX = def.offsetX ?? 0
  const offsetY = def.offsetY ?? 0
  const gapX = def.gapX ?? 0
  const gapY = def.gapY ?? 0
  const totalCol = def.startCol + frameIndex
  const col = totalCol % def.columns
  const row = def.row + Math.floor(totalCol / def.columns)

  return {
    x: offsetX + col * (def.frameWidth + gapX),
    y: offsetY + row * (def.frameHeight + gapY),
  }
}

const SpriteSheetCanvas: React.FC<{
  src: string
  animation: SpriteSheetAnimationDef
  displayHeight: number
  flipX: boolean
  speedMultiplier: number
  paused: boolean
  onComplete?: () => void
  className?: string
  style?: React.CSSProperties
}> = ({ src, animation, displayHeight, flipX, speedMultiplier, paused, onComplete, className, style }) => {
  const nodeRef = useRef<HTMLSpanElement>(null)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  const scale = displayHeight / animation.frameHeight
  const displayWidth = Math.round(animation.frameWidth * scale)
  const bgWidth = Math.round(animation.sheetWidth * scale)
  const bgHeight = Math.round(animation.sheetHeight * scale)

  useEffect(() => {
    const el = nodeRef.current
    if (!el) return

    const applyFrame = (frame: number) => {
      const { x, y } = getFrameCoords(animation, frame)
      el.style.backgroundPosition = `${-Math.round(x * scale)}px ${-Math.round(y * scale)}px`
    }

    applyFrame(0)

    if (paused || animation.frameCount <= 1 || animation.fps <= 0 || speedMultiplier <= 0) {
      return
    }

    let rafId = 0
    let frame = 0
    let accumulator = 0
    let lastTime = performance.now()
    let completed = false
    const frameDurationMs = 1000 / (animation.fps * speedMultiplier)

    const tick = (now: number) => {
      const dt = Math.min(100, Math.max(0, now - lastTime))
      lastTime = now
      accumulator += dt

      while (accumulator >= frameDurationMs) {
        accumulator -= frameDurationMs
        if (frame + 1 < animation.frameCount) {
          frame += 1
          applyFrame(frame)
        } else if (animation.loop) {
          frame = 0
          applyFrame(0)
        } else {
          completed = true
          onCompleteRef.current?.()
          break
        }
      }

      if (!completed) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
      }
    }
  }, [animation, paused, scale, speedMultiplier])

  return (
    <span
      ref={nodeRef}
      aria-hidden="true"
      className={className}
      style={{
        display: 'block',
        width: displayWidth,
        height: displayHeight,
        backgroundImage: `url(${src})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${bgWidth}px ${bgHeight}px`,
        imageRendering: animation.pixelated !== false ? 'pixelated' : 'auto',
        mixBlendMode: animation.blendMode,
        transform: flipX ? 'scaleX(-1)' : undefined,
        transformOrigin: 'center center',
        pointerEvents: 'none',
        userSelect: 'none',
        ...style,
      }}
    />
  )
}

const GifSprite: React.FC<{
  src: string
  animation: GifAnimationDef
  displayHeight: number
  flipX: boolean
  alt: string
  onComplete?: () => void
  className?: string
  style?: React.CSSProperties
}> = ({ src, animation, displayHeight, flipX, alt, onComplete, className, style }) => {
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useEffect(() => {
    if (animation.loop || !animation.durationMs || animation.durationMs <= 0) return
    const timer = window.setTimeout(() => {
      onCompleteRef.current?.()
    }, animation.durationMs)
    return () => window.clearTimeout(timer)
  }, [animation.durationMs, animation.loop, src])

  const displayWidth = Math.round((animation.naturalWidth / animation.naturalHeight) * displayHeight)

  return (
    <img
      src={src}
      alt={alt}
      aria-hidden={alt === '' ? true : undefined}
      width={displayWidth}
      height={displayHeight}
      draggable={false}
      className={className}
      style={{
        display: 'block',
        width: displayWidth,
        height: displayHeight,
        objectFit: 'contain',
        imageRendering: animation.pixelated ? 'pixelated' : 'auto',
        mixBlendMode: animation.blendMode,
        transform: flipX ? 'scaleX(-1)' : undefined,
        transformOrigin: 'center center',
        pointerEvents: 'none',
        userSelect: 'none',
        ...style,
      }}
    />
  )
}

/**
 * Dual-mode sprite renderer supporting transparent PNG sprite sheets and unmodified GIFs.
 *
 * Returns `null` whenever an asset is unapproved, missing a local path, or lacks verified
 * frame/image dimensions.
 */
export const SpriteRenderer: React.FC<SpriteRendererProps> = ({
  asset,
  animation,
  displayHeight,
  direction = 1,
  speedMultiplier = 1,
  paused = false,
  onComplete,
  alt = '',
  className,
  style,
}) => {
  if (!isAnimationReady(asset, animation)) return null

  const src = resolveAnimationSrc(asset, animation)
  if (!src) return null

  const flipX =
    (animation.facing === 'right' && direction === -1) ||
    (animation.facing === 'left' && direction === 1)

  if (animation.kind === 'spritesheet') {
    return (
      <SpriteSheetCanvas
        src={src}
        animation={animation}
        displayHeight={displayHeight}
        flipX={flipX}
        speedMultiplier={speedMultiplier}
        paused={paused}
        onComplete={onComplete}
        className={className}
        style={style}
      />
    )
  }

  return (
    <GifSprite
      src={src}
      animation={animation}
      displayHeight={displayHeight}
      flipX={flipX}
      alt={alt}
      onComplete={onComplete}
      className={className}
      style={style}
    />
  )
}
