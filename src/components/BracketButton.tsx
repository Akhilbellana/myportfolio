import React, { useEffect, useRef, useState } from 'react'
import { clearDecode, decodeElementText, prefersReducedMotion } from '../utils/decodeText'

interface BracketButtonProps {
  text: string
  href?: string
  newTab?: boolean
  btnHeight?: number
  fontSize?: number
  spread?: number
  caret?: boolean
  open?: boolean
  decodeIn?: boolean
  ink?: string
  mute?: string
  solid?: boolean
  fill?: string
  solidInk?: string
  onClick?: () => void
  className?: string
}

export const BracketButton: React.FC<BracketButtonProps> = ({
  text,
  href,
  newTab = false,
  btnHeight = 36,
  fontSize = 13,
  spread = 7,
  caret = true,
  open = false,
  decodeIn = false,
  ink = '#F3F3F1',
  mute = '#8E8D94',
  solid = false,
  fill = '#F3F3F1',
  solidInk = '#0B0A0F',
  onClick,
  className = '',
}) => {
  const [hovered, setHovered] = useState(false)
  const labelRef = useRef<HTMLSpanElement>(null)

  const activeInk = solid ? solidInk : ink
  const bracketColor = solid ? activeInk : mute
  const offset = hovered || open ? spread : 0

  useEffect(() => {
    if (decodeIn && labelRef.current && !prefersReducedMotion()) {
      decodeElementText(labelRef.current, text, 6, 70)
    }
    return () => clearDecode(labelRef.current)
  }, [text, decodeIn])

  const handleEnter = () => {
    setHovered(true)
    if (labelRef.current && !prefersReducedMotion()) {
      decodeElementText(labelRef.current, text, 8, 70)
    }
  }

  const handleLeave = () => {
    setHovered(false)
    clearDecode(labelRef.current)
    if (labelRef.current) {
      labelRef.current.textContent = text
    }
  }

  const bracketStyle = (dir: -1 | 1): React.CSSProperties => ({
    display: 'inline-block',
    color: hovered || open ? activeInk : bracketColor,
    opacity: solid ? 0.55 : 1,
    transform: `translateX(${dir * offset}px)`,
    transition: 'transform 0.45s cubic-bezier(0.22, 0.31, 0, 1), color 0.3s ease',
  })

  const baseStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    height: solid ? '100%' : btnHeight,
    minHeight: solid ? btnHeight : undefined,
    padding: solid ? '0 24px' : '0 2px',
    color: activeInk,
    fontFamily: 'var(--font-geist-mono)',
    fontSize,
    fontWeight: 500,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    background: solid ? fill : 'transparent',
    border: 0,
    cursor: 'pointer',
    boxSizing: 'border-box',
    width: solid ? '100%' : undefined,
    justifyContent: solid ? 'center' : undefined,
  }

  const inner = (
    <>
      <span style={bracketStyle(-1)} aria-hidden="true">
        [
      </span>
      <span ref={labelRef}>{text}</span>
      {caret && (
        <span
          data-gobo-anim=""
          aria-hidden="true"
          style={{
            width: 8,
            height: 14,
            background: activeInk,
            display: 'inline-block',
            animation: hovered ? 'none' : 'goboBlink 1s steps(1, end) infinite',
          }}
        />
      )}
      <span style={bracketStyle(1)} aria-hidden="true">
        ]
      </span>
    </>
  )

  if (href) {
    return (
      <a
        href={href}
        target={newTab ? '_blank' : undefined}
        rel={newTab ? 'noopener noreferrer' : undefined}
        onClick={(e) => {
          if (href.startsWith('#') && onClick) {
            e.preventDefault()
            onClick()
          } else if (onClick) {
            onClick()
          }
        }}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onFocus={handleEnter}
        onBlur={handleLeave}
        aria-label={text}
        className={className}
        style={baseStyle}
      >
        {inner}
      </a>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={handleLeave}
      aria-label={text}
      aria-expanded={open || undefined}
      className={className}
      style={baseStyle}
    >
      {inner}
    </button>
  )
}

