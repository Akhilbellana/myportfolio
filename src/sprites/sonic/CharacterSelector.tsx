import React, { useCallback, useRef, useState } from 'react'
import { SONIC_ROSTER, SonicCharacterId } from './roster'

export interface CharacterSelectorProps {
  selectedId: SonicCharacterId
  onSelect: (id: SonicCharacterId) => void
  isMobile: boolean
  isTablet: boolean
  region: 'hero' | 'stage' | 'contact'
  hidden?: boolean
}

/**
 * Compact dark Gobo-styled character selector dock positioned at the bottom center.
 *
 * - Sits neatly inside the open center zone between Sonic (left) and Virtual Guy (right)
 *   so it never overlaps either companion, the bottom panel nav bar, or the progress scrubber.
 * - Full keyboard navigation (`ArrowLeft` / `ArrowRight` / `Home` / `End`) and `role="radiogroup"`.
 */
export const CharacterSelector: React.FC<CharacterSelectorProps> = ({
  selectedId,
  onSelect,
  isMobile,
  isTablet,
  region,
  hidden = false,
}) => {
  const [hoveredId, setHoveredId] = useState<SonicCharacterId | null>(null)
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, idx: number) => {
      const len = SONIC_ROSTER.length
      let nextIdx = -1
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % len
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + len) % len
      else if (e.key === 'Home') nextIdx = 0
      else if (e.key === 'End') nextIdx = len - 1
      if (nextIdx >= 0) {
        e.preventDefault()
        onSelect(SONIC_ROSTER[nextIdx].id)
        buttonRefs.current[nextIdx]?.focus()
      }
    },
    [onSelect]
  )

  if (hidden) return null

  const activeEntry =
    SONIC_ROSTER.find((c) => c.id === (hoveredId ?? selectedId)) ?? SONIC_ROSTER[0]

  const slotSize = isMobile ? 21 : 24
  const bottomPx = isMobile
    ? region === 'hero'
      ? 224
      : 8
    : region === 'stage'
      ? isTablet
        ? 86
        : 48
      : 44

  return (
    <div
      style={{
        position: 'fixed',
        left: isMobile && region !== 'hero' ? 10 : '50%',
        bottom: bottomPx,
        transform: isMobile && region !== 'hero' ? 'none' : 'translateX(-50%)',
        zIndex: 17,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
        pointerEvents: 'none',
        maxWidth: isMobile
          ? region === 'hero'
            ? 'calc(100vw - 124px)'
            : 'calc(100vw - 96px)'
          : 'calc(100vw - 240px)',
        transition: 'bottom 0.28s cubic-bezier(0.22, 0.31, 0, 1)',
      }}
    >
      {/* Micro active/hovered character label */}
      {!isMobile && (
        <span
          className="gobo-kicker-type"
          aria-live="polite"
          style={{
            fontSize: 8,
            letterSpacing: '0.09em',
            color: activeEntry.accent,
            background: 'rgba(11, 10, 15, 0.82)',
            border: `1px solid ${activeEntry.accent}44`,
            borderRadius: 3,
            padding: '1px 5px',
            opacity: hoveredId ? 1 : 0.72,
            transition: 'color 0.2s ease, border-color 0.2s ease, opacity 0.2s ease',
            pointerEvents: 'none',
          }}
        >
          {activeEntry.shortLabel}
        </span>
      )}

      {/* Horizontal compact selector rail */}
      <div
        role="radiogroup"
        aria-label="Select runner companion character"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: isMobile ? 2 : 3,
          padding: isMobile ? '2px 4px' : '3px 4px',
          background: 'rgba(11, 10, 15, 0.86)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          borderRadius: 7,
          backdropFilter: 'blur(8px)',
          boxShadow: '0 6px 24px rgba(0, 0, 0, 0.45)',
          pointerEvents: 'auto',
          overflowX: isMobile ? 'auto' : 'visible',
          maxWidth: '100%',
          scrollbarWidth: 'none',
        }}
      >
        {SONIC_ROSTER.map((entry, idx) => {
          const isSelected = entry.id === selectedId
          const isHovered = entry.id === hoveredId
          return (
            <button
              key={entry.id}
              ref={(el) => {
                buttonRefs.current[idx] = el
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`Select ${entry.name}`}
              title={entry.name}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelect(entry.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              onMouseEnter={() => setHoveredId(entry.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === entry.id ? null : prev))}
              onFocus={() => setHoveredId(entry.id)}
              onBlur={() => setHoveredId((prev) => (prev === entry.id ? null : prev))}
              style={{
                position: 'relative',
                flex: 'none',
                width: slotSize,
                height: slotSize,
                padding: 2,
                borderRadius: 5,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: isSelected
                  ? `${entry.accent}22`
                  : isHovered
                    ? 'rgba(255, 255, 255, 0.08)'
                    : 'rgba(255, 255, 255, 0.02)',
                border: isSelected
                  ? `1px solid ${entry.accent}`
                  : isHovered
                    ? '1px solid rgba(255, 255, 255, 0.34)'
                    : '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: isSelected ? `0 0 10px ${entry.accent}55` : 'none',
                transform: isSelected
                  ? 'translateY(-1px) scale(1.06)'
                  : isHovered
                    ? 'translateY(-1px) scale(1.04)'
                    : 'none',
                transition:
                  'transform 0.18s cubic-bezier(0.22, 0.31, 0, 1), background 0.18s ease, border-color 0.18s ease, box-shadow 0.2s ease',
                outline: 'none',
              }}
            >
              <img
                src={entry.previewSrc}
                alt=""
                aria-hidden="true"
                width={slotSize - 6}
                height={slotSize - 6}
                draggable={false}
                style={{
                  width: slotSize - 6,
                  height: slotSize - 6,
                  objectFit: 'contain',
                  imageRendering: 'pixelated',
                  opacity: isSelected || isHovered ? 1 : 0.72,
                  transition: 'opacity 0.16s ease',
                  pointerEvents: 'none',
                  userSelect: 'none',
                }}
              />
            </button>
          )
        })}
      </div>
    </div>
  )
}
