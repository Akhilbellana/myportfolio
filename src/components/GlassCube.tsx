import React, { useEffect, useRef } from 'react'
import { computeHeroStripGeo, stripState } from '../utils/stripState'
import { prefersReducedMotion } from '../utils/decodeText'

const MARK_SVG = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><mask id="acut"><rect width="100" height="100" fill="#fff"/><text x="50" y="70" text-anchor="middle" font-family="Geist, Helvetica Neue, Arial, sans-serif" font-weight="700" font-size="58" fill="#000">A</text></mask></defs><circle cx="50" cy="50" r="48" fill="currentColor" mask="url(#acut)"/></svg>`

const FACE_NORMALS: [number, number, number][] = [
  [0, 0, 1],
  [0, 0, -1],
  [1, 0, 0],
  [-1, 0, 0],
  [0, -1, 0],
  [0, 1, 0],
]

const CUBE_CFG = {
  base: [45, -135, 90] as const,
  idle: 0.5,
  pointer: 4,
  lerp: 0.08,
  scrollX: 0.6,
  scrollY: -0.6,
}

const rotX = (a: number) => [
  1,
  0,
  0,
  0,
  Math.cos(a),
  -Math.sin(a),
  0,
  Math.sin(a),
  Math.cos(a),
]
const rotY = (a: number) => [
  Math.cos(a),
  0,
  Math.sin(a),
  0,
  1,
  0,
  -Math.sin(a),
  0,
  Math.cos(a),
]
const rotZ = (a: number) => [
  Math.cos(a),
  -Math.sin(a),
  0,
  Math.sin(a),
  Math.cos(a),
  0,
  0,
  0,
  1,
]
const mul3 = (a: number[], b: number[]) => {
  const out: number[] = []
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      out.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c])
    }
  }
  return out
}

const DEG = Math.PI / 180
const TAU = Math.PI * 2
const BASE_MAT = mul3(
  mul3(rotX(CUBE_CFG.base[0] * DEG), rotY(CUBE_CFG.base[1] * DEG)),
  rotZ(CUBE_CFG.base[2] * DEG)
)
const BASE_TRANSFORM = `rotateX(${CUBE_CFG.base[0]}deg) rotateY(${CUBE_CFG.base[1]}deg) rotateZ(${CUBE_CFG.base[2]}deg)`

const FACE_TRANSFORMS = [
  'translateZ(var(--ch))',
  'rotateY(180deg) translateZ(var(--ch))',
  'rotateY(90deg) translateZ(var(--ch))',
  'rotateY(-90deg) translateZ(var(--ch))',
  'rotateX(90deg) translateZ(var(--ch))',
  'rotateX(-90deg) translateZ(var(--ch))',
]

const LAYER_COUNT = 14

interface GlassCubeProps {
  placement?: 'Hero' | 'Inline'
  size?: number
  appearDelay?: number
  motion?: boolean
  className?: string
}

export const GlassCube: React.FC<GlassCubeProps> = ({
  placement = 'Hero',
  size = 112,
  appearDelay = 1.35,
  motion = true,
  className = '',
}) => {
  const isHero = placement === 'Hero'
  const wrapRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const box = boxRef.current
    const inner = innerRef.current
    if (!wrap || !box || !inner) return

    const reduced = !motion || prefersReducedMotion()
    const faces = Array.from(inner.querySelectorAll<HTMLElement>('[data-face]'))

    let hoverSpin = 0
    let smoothX = 0
    let smoothY = 0
    let clickOffset = 0
    let clickVel = 0
    let hovered = false
    let scale = 1
    let pointer: { cx: number; cy: number } | null = null
    let raf = 0
    let stopped = false
    let lastTime = performance.now()

    const onEnter = () => {
      hovered = true
    }
    const onLeave = () => {
      hovered = false
    }
    const onClick = () => {
      clickVel += 14
    }
    const onPointerMove = (e: PointerEvent) => {
      pointer = { cx: e.clientX, cy: e.clientY }
    }
    const onDocLeave = () => {
      pointer = null
    }

    box.addEventListener('mouseenter', onEnter)
    box.addEventListener('mouseleave', onLeave)
    box.addEventListener('click', onClick)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', onDocLeave)

    const positionHero = () => {
      if (!isHero) return
      const w = wrap.clientWidth
      const h = wrap.clientHeight
      if (!w || !h) return
      const geo =
        stripState.geo && !stripState.geo.vert
          ? stripState.geo
          : { ...computeHeroStripGeo(w, h), H: h }
      const stripBottom = geo.CY + geo.S / 2
      const avail = geo.H - stripBottom - 46
      box.style.top = `${Math.round(stripBottom + avail / 2 - size / 2)}px`
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now
      const f = dt * 60
      positionHero()

      if (!reduced) {
        hoverSpin = (hoverSpin + (hovered ? CUBE_CFG.idle * dt * 1.2 : 0)) % TAU
        clickOffset += clickVel * dt
        clickVel *= 0.92 ** f
      }

      const idleT = reduced ? 0 : (CUBE_CFG.idle * now) / 1000
      const rxBase = 0.3 + idleT + hoverSpin
      const ryBase = 0.7 + idleT + hoverSpin
      const rzBase = 0.2 + idleT

      let tx = 0
      let ty = 0
      if (pointer && !reduced) {
        ty = ((pointer.cx / window.innerWidth) * 2 - 1) * CUBE_CFG.pointer
        tx = ((pointer.cy / window.innerHeight) * 2 - 1) * CUBE_CFG.pointer
      }
      const lerpAlpha = 1 - (1 - CUBE_CFG.lerp) ** f
      smoothX += (tx - smoothX) * lerpAlpha
      smoothY += (ty - smoothY) * lerpAlpha

      const scrollPhase = reduced ? 0 : stripState.pos / (stripState.stride || 1)
      const rx = rxBase + smoothX + CUBE_CFG.scrollX * scrollPhase
      const ry = ryBase + smoothY + CUBE_CFG.scrollY * scrollPhase + clickOffset
      const rz = rzBase

      scale += ((hovered && !reduced ? 1.1 : 1) - scale) * (1 - 0.86 ** f)
      inner.style.transform = `scale(${scale.toFixed(3)}) ${BASE_TRANSFORM} rotateX(${rx.toFixed(4)}rad) rotateY(${ry.toFixed(4)}rad) rotateZ(${rz.toFixed(4)}rad)`

      const mat = mul3(mul3(mul3(BASE_MAT, rotX(rx)), rotY(ry)), rotZ(rz))
      FACE_NORMALS.forEach((n, idx) => {
        const nx = mat[0] * n[0] + mat[1] * n[1] + mat[2] * n[2]
        const ny = mat[3] * n[0] + mat[4] * n[1] + mat[5] * n[2]
        const nz = mat[6] * n[0] + mat[7] * n[1] + mat[8] * n[2]
        const light = Math.max(0, -0.45 * nx - 0.6 * ny + 0.66 * nz)
        faces[idx]?.style.setProperty('--l', light.toFixed(3))
      })
    }

    const loop = (now: number) => {
      if (stopped) return
      tick(now)
      raf = requestAnimationFrame(loop)
    }

    tick(performance.now())
    if (!reduced) {
      raf = requestAnimationFrame(loop)
    }

    const ro = new ResizeObserver(() => tick(performance.now()))
    ro.observe(wrap)

    return () => {
      stopped = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      box.removeEventListener('mouseenter', onEnter)
      box.removeEventListener('mouseleave', onLeave)
      box.removeEventListener('click', onClick)
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('mouseleave', onDocLeave)
    }
  }, [isHero, size, motion])

  const half = size / 2
  const depth = (size * 18) / 112

  return (
    <div
      ref={wrapRef}
      className={className}
      style={{
        position: 'relative',
        width: isHero ? '100%' : size,
        height: isHero ? '100%' : size,
        pointerEvents: isHero ? 'none' : 'auto',
      }}
    >
      <div
        ref={boxRef}
        data-gobo-anim=""
        role="img"
        aria-label="AKHIL mark"
        style={{
          position: isHero ? 'absolute' : 'relative',
          left: isHero ? '50%' : 0,
          top: 0,
          width: size,
          height: size,
          marginLeft: isHero ? -half : 0,
          perspective: 620,
          cursor: 'pointer',
          pointerEvents: 'auto',
          ['--ch' as string]: `${half}px`,
          animation: `goboFadeUp 0.9s cubic-bezier(0.22, 0.31, 0, 1) ${appearDelay}s both`,
        }}
      >
        <div
          ref={innerRef}
          style={{
            position: 'absolute',
            inset: 0,
            transformStyle: 'preserve-3d',
            willChange: 'transform',
            transform: `${BASE_TRANSFORM} rotateX(0.3rad) rotateY(0.7rad) rotateZ(0.2rad)`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: size * 0.571,
              height: size * 0.571,
              margin: `${size * -0.2855}px 0 0 ${size * -0.2855}px`,
              transformStyle: 'preserve-3d',
            }}
          >
            {Array.from({ length: LAYER_COUNT }, (_, i) => {
              const t = i / (LAYER_COUNT - 1)
              const c = Math.round(138 + t * 104)
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    transform: `translateZ(${((t - 0.5) * depth).toFixed(2)}px)`,
                    color: `rgb(${c}, ${c}, ${Math.min(255, c + 6)})`,
                  }}
                  dangerouslySetInnerHTML={{ __html: MARK_SVG }}
                />
              )
            })}
          </div>
          {FACE_TRANSFORMS.map((tr, i) => (
            <i
              key={i}
              data-face=""
              style={{
                position: 'absolute',
                inset: 0,
                transform: tr,
                border: '1px solid rgba(255, 255, 255, calc(0.16 + var(--l, 0) * 0.35))',
                background:
                  'linear-gradient(135deg, rgba(255, 255, 255, calc(0.05 + var(--l, 0) * 0.16)), rgba(255, 255, 255, 0.012) 52%, rgba(255, 255, 255, calc(0.03 + var(--l, 0) * 0.07)))',
                boxShadow: `inset 0 0 ${Math.round((22 * size) / 112)}px rgba(255, 255, 255, 0.06)`,
              }}
            />
          ))}
        </div>
        {isHero && (
          <div
            style={{
              position: 'absolute',
              left: '14%',
              right: '14%',
              bottom: -30,
              height: 12,
              borderRadius: '50%',
              background: 'radial-gradient(closest-side, rgba(0, 0, 0, 0.55), transparent)',
              filter: 'blur(3px)',
            }}
          />
        )}
      </div>
    </div>
  )
}

