import React, { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../utils/decodeText'

interface PixelLogoProps {
  text: string
  href?: string
  onClick?: () => void
  className?: string
}

const PIXEL_STEPS = [20, 12, 6, 3]

export const PixelLogo: React.FC<PixelLogoProps> = ({
  text,
  href = '#top',
  onClick,
  className = '',
}) => {
  const wrapRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const textEl = textRef.current
    if (!wrap || !textEl) return

    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    canvas.style.cssText =
      'position:absolute;left:-14px;top:-14px;display:none;pointer-events:none;'
    wrap.appendChild(canvas)

    let timer = 0

    const triggerPixelate = (e: PointerEvent | FocusEvent) => {
      if (timer || prefersReducedMotion()) return
      if ('pointerType' in e && e.pointerType === 'touch') return

      const wrapRect = wrap.getBoundingClientRect()
      const textRect = textEl.getBoundingClientRect()
      const width = Math.ceil(wrapRect.width) + 28
      const height = Math.ceil(wrapRect.height) + 28
      if (width <= 28 || height <= 28) return

      const dpr = Math.min(2, Math.round(window.devicePixelRatio || 1))
      const offscreen = document.createElement('canvas')
      offscreen.width = width * dpr
      offscreen.height = height * dpr

      const ctxOff = offscreen.getContext('2d', { willReadFrequently: true })
      const ctxMain = canvas.getContext('2d')
      if (!ctxOff || !ctxMain) return

      ctxOff.scale(dpr, dpr)
      const cs = getComputedStyle(textEl)
      const fontSize = parseFloat(cs.fontSize) || 104
      ctxOff.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
      ctxOff.fillStyle = cs.color

      const metrics = ctxOff.measureText('A')
      const ascent = metrics.fontBoundingBoxAscent || fontSize * 0.72
      const descent = metrics.fontBoundingBoxDescent || fontSize * 0.14
      const baseline =
        textRect.top - wrapRect.top + (textRect.height - (ascent + descent)) / 2 + ascent

      const node = textEl.firstChild
      if (node && node.nodeType === Node.TEXT_NODE) {
        const range = document.createRange()
        const str = node.nodeValue || ''
        for (let i = 0; i < str.length; i++) {
          if (str[i] === ' ') continue
          range.setStart(node, i)
          range.setEnd(node, i + 1)
          const charRect = range.getBoundingClientRect()
          ctxOff.fillText(str[i], 14 + charRect.left - wrapRect.left, 14 + baseline)
        }
      } else {
        ctxOff.fillText(text, 14, 14 + baseline)
      }

      const imgData = ctxOff.getImageData(0, 0, offscreen.width, offscreen.height).data
      canvas.width = offscreen.width
      canvas.height = offscreen.height
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctxMain.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctxMain.fillStyle = cs.color

      const scale = fontSize / 121
      const drawBlock = (stepPx: number) => {
        ctxMain.clearRect(0, 0, width, height)
        for (let y = 0; y < height; y += stepPx) {
          for (let x = 0; x < width; x += stepPx) {
            const sx = Math.min(offscreen.width - 1, Math.round((x + stepPx / 2) * dpr))
            const sy = Math.min(offscreen.height - 1, Math.round((y + stepPx / 2) * dpr))
            if (imgData[(sy * offscreen.width + sx) * 4 + 3] > 110) {
              ctxMain.fillRect(x, y, stepPx, stepPx)
            }
          }
        }
      }

      const sizes = PIXEL_STEPS.map((v) => Math.max(2, Math.round(v * scale)))
      textEl.style.opacity = '0'
      canvas.style.display = 'block'

      let idx = 0
      drawBlock(sizes[0])
      timer = window.setInterval(() => {
        idx++
        if (idx >= sizes.length) {
          window.clearInterval(timer)
          timer = 0
          canvas.style.display = 'none'
          textEl.style.opacity = ''
        } else {
          drawBlock(sizes[idx])
        }
      }, 70)
    }

    wrap.addEventListener('pointerenter', triggerPixelate)
    wrap.addEventListener('focusin', triggerPixelate)

    return () => {
      window.clearInterval(timer)
      wrap.removeEventListener('pointerenter', triggerPixelate)
      wrap.removeEventListener('focusin', triggerPixelate)
      canvas.remove()
      textEl.style.opacity = ''
    }
  }, [text])

  return (
    <div
      ref={wrapRef}
      style={{
        position: 'relative',
        width: 'auto',
        height: 'auto',
        whiteSpace: 'pre',
        display: 'inline-block',
      }}
      className={className}
    >
      <a
        ref={textRef}
        href={href}
        onClick={(e) => {
          if (onClick) {
            e.preventDefault()
            onClick()
          }
        }}
        className="gobo-logo-type"
        style={{
          display: 'inline-block',
          textDecoration: 'none',
          cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        {text}
      </a>
    </div>
  )
}

