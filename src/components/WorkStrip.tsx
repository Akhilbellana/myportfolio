import React, { useEffect, useRef, useState } from 'react'
import { ProjectEntry } from '../data/resume'
import { abbreviateStripTitle, GOBO_GLYPHS, prefersReducedMotion } from '../utils/decodeText'
import { computeHeroStripGeo, stripState } from '../utils/stripState'

const VERT_SHADER = `
attribute vec2 aPos;
varying vec2 vUv;
void main(){
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

const FRAG_SHADER = `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes; uniform float uDpr;
uniform sampler2D uAtlas; uniform vec2 uGrid; uniform float uN;
uniform float uOffset; uniform float uS; uniform float uGap; uniform float uLabH; uniform float uRad;
uniform float uVert; uniform float uA0; uniform float uC0; uniform float uLo; uniform float uHi; uniform float uStride; uniform vec4 uFade;
uniform float uShrink; uniform float uTime; uniform float uIntro; uniform float uWob;
uniform float uE0; uniform float uMag; uniform float uLift; uniform float uVMag; uniform float uBendAmt;
uniform vec3 uCube; uniform vec3 uLabel; uniform vec3 uTint; uniform float uTintAmt;
uniform float uHover; uniform float uHoverT; uniform float uSeed;

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r; }
float eOut(float x){ return 1.0 - pow(1.0 - x, 3.0); }
float eInOut(float x){ return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) * 0.5; }
float oval(vec2 uv, vec2 c, vec2 r, float fall){ return pow(clamp(1.0 - length((uv - c) / r), 0.0, 1.0), fall); }

vec3 bg(vec2 p){
  vec2 uv = p / uRes;
  float t = uTime;
  vec2 w = uv + 0.03 * vec2(sin(uv.y * 3.1 + t * 0.23), cos(uv.x * 2.6 - t * 0.19));
  vec3 col = mix(vec3(0.052, 0.048, 0.068), vec3(0.026, 0.025, 0.034), uv.y);
  vec3 ultra = vec3(0.16, 0.23, 1.0), violet = vec3(0.50, 0.22, 0.95), teal = vec3(0.0, 0.66, 0.60);
  vec3 plum = vec3(0.66, 0.13, 0.46), ember = vec3(0.90, 0.36, 0.10);
  vec3 top = mix(mix(ultra, violet, 0.5 + 0.5 * sin(t * 0.11)), teal, (0.5 + 0.5 * sin(t * 0.07 + 1.7)) * 0.55);
  top = mix(top, uTint, uTintAmt * 0.55);
  col += top * oval(w, vec2(0.5 + 0.1 * sin(t * 0.13), -0.06), vec2(1.0, 0.46), 1.6) * 0.46;
  col += mix(plum, ember, 0.5 + 0.5 * sin(t * 0.09 + 0.6)) * oval(w, vec2(0.12 + 0.07 * sin(t * 0.15), 1.1), vec2(0.62, 0.46), 1.8) * 0.3;
  col += mix(teal, ultra, 0.5 + 0.5 * sin(t * 0.12 + 2.4)) * oval(w, vec2(0.9 + 0.05 * cos(t * 0.11), 1.06), vec2(0.56, 0.44), 1.8) * 0.26;
  col += mix(uTint, top, 0.3) * oval(w, vec2(0.5, 0.5), vec2(0.42, 0.3), 2.2) * 0.07 * uTintAmt;
  return col;
}

vec4 strip(vec2 p){
  bool vert = uVert > 0.5;
  float A = vert ? p.y : p.x;
  float X = vert ? p.x : p.y;
  float s = A - uA0 + uOffset;
  float k = floor(s / uStride + 0.5);
  float local = s - k * uStride - (vert ? uLabH * 0.5 : 0.0);
  float ord = k + 4.0;
  float e1 = clamp((uIntro - 0.1 - ord * 0.05) / 0.7, 0.0, 1.0);
  if (e1 <= 0.0) return vec4(0.0);
  float e2 = clamp((uIntro - 0.45 - ord * 0.06) / 1.3, 0.0, 1.0);
  float grow = eInOut(e2);
  bool hov = abs(k - uHover) < 0.5;
  float hT = hov ? uHoverT : 0.0;
  float sz = uS * (1.0 - 0.07 * uShrink) * (1.0 + 0.025 * hT);
  float h = mix(min(16.0, sz), sz, grow);
  float cc = uC0 + (1.0 - eOut(e1)) * (vert ? uRes.x * 0.9 : uRes.y * 0.7) + sin(s * 0.0042 + uTime * 0.85) * uWob;
  vec2 c = vert ? vec2(X - cc, local) : vec2(local, X - cc);
  float slot = mod(k, uN);
  float ci = mod(slot, uGrid.x);
  float ri = floor(slot / uGrid.x + 0.001);
  vec4 col = vec4(0.0);
  float inside = clamp(0.5 - sdBox(c, vec2(sz, h) * 0.5, min(uRad, h * 0.5)), 0.0, 1.0);
  if (inside > 0.0) {
    vec2 iuv = vec2(c.x / sz + 0.5, c.y / sz + 0.5);
    vec2 auv = vec2((ci + clamp(iuv.x, 0.002, 0.998)) / uGrid.x, (ri + (64.0 + clamp(iuv.y * 512.0, 1.0, 511.0)) / 576.0) / uGrid.y);
    vec3 img = texture2D(uAtlas, auv).rgb;
    vec2 cell = floor(clamp(iuv, 0.0, 0.999) * 10.0);
    float rp = clamp((uIntro - 1.15 - ord * 0.07) / 0.6, 0.0, 1.0);
    float cover = 1.0;
    cover = mix(cover, step(hash(cell + slot * 7.13), 0.75), step(0.2, rp));
    cover = mix(cover, step(hash(cell + 3.1 + slot), 0.5), step(0.4, rp));
    cover = mix(cover, step(hash(cell + 9.7 - slot), 0.25), step(0.6, rp));
    cover = mix(cover, 0.0, step(0.8, rp));
    img = mix(img, vec3(0.11, 0.105, 0.13), cover);
    if (hT > 0.001) {
      vec2 cc2 = min(cell, 9.0 - cell);
      float dc = max(cc2.x, cc2.y);
      float hv = hash(cell * 1.7 + 17.0 + slot + uSeed);
      float pick = step(dc, 2.0) * step(hv, 0.52);
      float st = dc / 2.0 * 0.32 + hv * 0.5;
      float a = smoothstep(st, st + 0.24, hT) * 0.78 * pick;
      img = clamp((img - 0.5) * (1.0 + 0.1 * hT) + 0.5 + 0.03 * hT, 0.0, 1.0);
      img = mix(img, uCube, a);
    }
    col = vec4(img * inside, inside);
  }
  float ly = c.y + h * 0.5 + uLabH;
  if (ly >= 0.0 && ly < uLabH && abs(c.x) < sz * 0.5) {
    vec2 luv = vec2(c.x / sz + 0.5, ly / uLabH);
    vec2 auv2 = vec2((ci + clamp(luv.x, 0.004, 0.996)) / uGrid.x, (ri + clamp(luv.y * 64.0, 1.5, 58.0) / 576.0) / uGrid.y);
    float a = texture2D(uAtlas, auv2).a * smoothstep(0.55, 1.0, grow);
    col = vec4(uLabel * a, a) + col * (1.0 - a);
  }
  return col;
}

vec2 bendMap(vec2 p, out float t, out float sg){
  bool vert = uVert > 0.5;
  vec2 q = vert ? p.yx : p;
  float hw = q.x < uA0 ? uA0 - uLo : uHi - uA0;
  float u = (q.x - uA0) / hw;
  float a = abs(u);
  sg = u < 0.0 ? -1.0 : 1.0;
  float vy = (q.y - uC0) / uS;
  float e0 = max(0.2, uE0 - 0.1 * vy * vy);
  t = smoothstep(e0, 1.0, a) * uBendAmt;
  float span = max(1.0 - e0, 0.001);
  float ex = max(a - e0, 0.0) * uBendAmt;
  float aq = a - uMag * ex * ex / (2.0 * span);
  float cl = uC0 - sg * uLift * t * t;
  vec2 r = vec2(uA0 + sg * aq * hw, uC0 + (q.y - cl) / (1.0 + uVMag * t));
  return vert ? r.yx : r;
}

void main(){
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uRes;
  vec3 col;
  vec3 base = bg(p);
  vec4 s;
  float t, sg;
  vec2 q = bendMap(p, t, sg);
  if (t < 0.002) {
    s = strip(q); col = s.rgb + base * (1.0 - s.a);
  } else {
    vec2 dd = vec2(sg * 18.0, -sg * 6.0) * t * t;
    if (uVert > 0.5) dd = dd.yx;
    vec3 acc = vec3(0.0); vec3 ws = vec3(0.0); float al = 0.0;
    for (int i = 0; i < 7; i++) {
      float k = float(i) / 6.0;
      vec3 w = vec3(exp(-pow(k / 0.38, 2.0)), exp(-pow((k - 0.5) / 0.38, 2.0)), exp(-pow((k - 1.0) / 0.38, 2.0)));
      s = strip(q + dd * (k - 0.5));
      acc += (s.rgb + base * (1.0 - s.a)) * w; ws += w; al += s.a;
    }
    col = acc / ws;
    al /= 7.0;
    float hl = smoothstep(0.03, 0.2, t) * (1.0 - smoothstep(0.2, 0.5, t));
    col = mix(col, col * (1.0 - 0.3 * t * t) + vec3(0.08) * hl, al);
  }
  col = mix(base, col, smoothstep(uFade.x, uFade.y, p.y) * (1.0 - smoothstep(uFade.z, uFade.w, p.y)));
  col += (hash(p * uDpr + fract(uTime) * 61.0) - 0.5) * 0.022;
  gl_FragColor = vec4(col, 1.0);
}
`

const UNIFORM_NAMES =
  'uRes.uDpr.uAtlas.uGrid.uN.uOffset.uS.uGap.uLabH.uVert.uA0.uC0.uLo.uHi.uStride.uFade.uRad.uShrink.uTime.uIntro.uWob.uE0.uMag.uLift.uVMag.uBendAmt.uCube.uLabel.uTint.uTintAmt.uHover.uHoverT.uSeed'.split(
    '.'
  )

const BEND_CFG = {
  desk: { e0: 0.6, mag: 0.45, lift: 0.42, vmag: 0.36 },
  col: { e0: 0.5, mag: 0.45, lift: 0.22, vmag: 0.3 },
}

const smoothstep = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}

function drawProjectTileToAtlas(
  ctx: CanvasRenderingContext2D,
  project: ProjectEntry,
  x: number,
  y: number
) {
  const size = 512
  // Authentic Gobo dark slate tile base
  ctx.fillStyle = '#15141b'
  ctx.fillRect(x, y, size, size)

  const [r, g, b] = project.tintRgb.map((v) => Math.round(v * 255))

  // Subtle restrained tonal depth (monochrome slate + faint tint)
  const grad = ctx.createRadialGradient(
    x + size * 0.28,
    y + size * 0.25,
    24,
    x + size * 0.5,
    y + size * 0.55,
    size * 0.85
  )
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.20)`)
  grad.addColorStop(0.5, 'rgba(32, 31, 40, 0.35)')
  grad.addColorStop(1, 'rgba(11, 10, 15, 0.96)')
  ctx.fillStyle = grad
  ctx.fillRect(x, y, size, size)

  // Architectural hairline grid lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
  ctx.lineWidth = 1
  for (let i = 1; i < 4; i++) {
    const p = Math.round((size / 4) * i) + 0.5
    ctx.beginPath()
    ctx.moveTo(x + p, y + 32)
    ctx.lineTo(x + p, y + size - 32)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(x + 32, y + p)
    ctx.lineTo(x + size - 32, y + p)
    ctx.stroke()
  }

  // Distinct geometric emblem per project (01 = rings, 02 = stacked microservices, 03 = dual nodes)
  ctx.save()
  ctx.strokeStyle = 'rgba(243, 243, 241, 0.45)'
  ctx.lineWidth = 1.5
  const cx = x + size / 2
  const cy = y + size / 2 - 14
  if (project.number === '01') {
    ctx.beginPath()
    ctx.arc(cx - 28, cy, 58, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(cx + 28, cy, 58, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = 'rgba(243, 243, 241, 0.75)'
    ctx.beginPath()
    ctx.arc(cx, cy, 5, 0, Math.PI * 2)
    ctx.fill()
  } else if (project.number === '02') {
    for (let k = -1; k <= 1; k++) {
      ctx.strokeRect(cx - 72 + k * 22, cy - 42 + k * 18, 124, 68)
    }
  } else {
    ctx.beginPath()
    ctx.moveTo(cx - 64, cy - 36)
    ctx.lineTo(cx + 64, cy + 36)
    ctx.moveTo(cx - 64, cy + 36)
    ctx.lineTo(cx + 64, cy - 36)
    ctx.stroke()
    ctx.strokeRect(cx - 74, cy - 46, 148, 92)
  }
  ctx.restore()

  // Editorial index + tag inside tile
  ctx.fillStyle = '#F3F3F1'
  ctx.font = `500 22px 'Geist Mono', monospace`
  ctx.textAlign = 'left'
  ctx.fillText(project.number, x + 32, y + 54)

  ctx.fillStyle = 'rgba(243, 243, 241, 0.72)'
  ctx.font = `400 18px 'Geist Mono', monospace`
  ctx.textAlign = 'right'
  ctx.fillText(project.date ? project.date.toUpperCase() : 'FULL STACK', x + size - 32, y + 54)

  ctx.textAlign = 'left'
  ctx.fillStyle = '#F3F3F1'
  ctx.font = `500 24px 'Geist', sans-serif`
  const words = project.title.split(' ')
  let line = ''
  let ly = y + size - 82
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > size - 64) {
      ctx.fillText(line, x + 32, ly)
      line = w
      ly += 28
    } else {
      line = test
    }
  }
  if (line) ctx.fillText(line, x + 32, ly)

  ctx.fillStyle = 'rgba(243, 243, 241, 0.6)'
  ctx.font = `400 16px 'Geist Mono', monospace`
  ctx.fillText(project.technologies.slice(0, 3).join(' · ').toUpperCase(), x + 32, y + size - 30)

  // Sheen + subtle film grain matching Gobo
  const sheen = ctx.createLinearGradient(x, y, x + size, y + size)
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.1)')
  sheen.addColorStop(0.55, 'rgba(255, 255, 255, 0)')
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0.18)')
  ctx.fillStyle = sheen
  ctx.fillRect(x, y, size, size)

  try {
    const imgData = ctx.getImageData(x, y, size, size)
    const d = imgData.data
    for (let i = 0; i < d.length; i += 4) {
      const n = (Math.random() - 0.5) * 14
      d[i] += n
      d[i + 1] += n
      d[i + 2] += n
    }
    ctx.putImageData(imgData, x, y)
  } catch {
    // ignore
  }
}

interface WorkStripProps {
  projects: ProjectEntry[]
  label?: string
  openLabel?: string
  drift?: number
  bendEdges?: boolean
  motion?: boolean
  onSelectProject: (project: ProjectEntry) => void
}

export const WorkStrip: React.FC<WorkStripProps> = ({
  projects,
  label = 'Selected work',
  openLabel = 'Open',
  drift = 30,
  bendEdges = true,
  motion = true,
  onSelectProject,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const labelRef = useRef<HTMLParagraphElement>(null)
  const activeTitleRef = useRef<HTMLDivElement>(null)
  const vTrackRef = useRef<HTMLDivElement>(null)
  const vTickRef = useRef<HTMLElement>(null)
  const vHitRef = useRef<HTMLSpanElement>(null)
  const pillRef = useRef<HTMLDivElement>(null)
  const pillCanvasRef = useRef<HTMLCanvasElement>(null)
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return

    const reduced = !motion || prefersReducedMotion()
    let stopped = false
    let raf = 0
    const cleanups: (() => void)[] = []
    const on = (
      el: HTMLElement | Window | Document,
      ev: string,
      fn: EventListenerOrEventListenerObject,
      opts?: AddEventListenerOptions
    ) => {
      el.addEventListener(ev, fn, opts)
      cleanups.push(() => el.removeEventListener(ev, fn, opts))
    }

    let W = 0
    let H = 0
    let dpr = 1
    let S = 0
    let gap = 14
    let CY = 0
    let labH = 0
    let A0 = 0
    let C0 = 0
    let lo = 0
    let hi = 0
    let fade = [-2, -1, 1e6, 1e6 + 1]
    let vert = false
    const bend = { ...BEND_CFG.desk }
    const isTouch =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(hover: none) and (pointer: coarse)').matches
    const count = Math.max(1, projects.length)

    const activeEl = activeTitleRef.current!
    const labelEl = labelRef.current!
    const vTrackEl = vTrackRef.current!
    const vTickEl = vTickRef.current!
    const pillEl = pillRef.current!
    const pillCanvas = pillCanvasRef.current!
    const pillCtx = pillCanvas.getContext('2d')!

    const getLayerBounds = (selector: string) => {
      const target = document.querySelector(selector)
      if (!target) return null
      const r = target.getBoundingClientRect()
      const b = wrap.getBoundingClientRect()
      return r.height ? { top: r.top - b.top, bottom: r.bottom - b.top } : null
    }

    const stride = () => (vert ? S + labH + gap : S + gap)

    const atlasCols = Math.ceil(Math.sqrt(count))
    const atlasRows = Math.ceil(count / atlasCols)
    const atlas = document.createElement('canvas')
    atlas.width = atlasCols * 512
    atlas.height = atlasRows * 576
    const atlasCtx = atlas.getContext('2d', { willReadFrequently: true })!
    let lastLabPx = 0
    let atlasReady = false

    const calcLabelPx = () => Math.round(Math.min(28, Math.max(21, 5888 / Math.max(1, S))))

    const drawAtlasLabels = () => {
      lastLabPx = calcLabelPx()
      atlasCtx.textBaseline = 'alphabetic'
      projects.forEach((p, idx) => {
        const ax = (idx % atlasCols) * 512
        const ay = Math.floor(idx / atlasCols) * 576
        atlasCtx.clearRect(ax, ay, 512, 64)
        atlasCtx.font = `400 ${lastLabPx}px 'Geist Mono', ui-monospace, monospace`
        if ('letterSpacing' in atlasCtx) {
          ;(atlasCtx as unknown as { letterSpacing: string }).letterSpacing = '0.6px'
        }
        const ind = p.category.toUpperCase()
        atlasCtx.textAlign = 'right'
        atlasCtx.fillStyle = 'rgba(255, 255, 255, 0.62)'
        atlasCtx.fillText(ind, ax + 512 - 2, ay + 46)

        const indW = atlasCtx.measureText(ind).width + 24
        atlasCtx.textAlign = 'left'
        atlasCtx.fillStyle = '#fff'
        let title = `${p.number} ${p.title}`.toUpperCase()
        while (atlasCtx.measureText(title).width > 510 - indW && title.length > 6) {
          title = title.slice(0, -2) + '…'
        }
        atlasCtx.fillText(title, ax + 2, ay + 46)
      })
    }

    const drawAtlasTiles = () => {
      projects.forEach((p, idx) => {
        const ax = (idx % atlasCols) * 512
        const ay = Math.floor(idx / atlasCols) * 576 + 64
        drawProjectTileToAtlas(atlasCtx, p, ax, ay)
      })
    }

    let gl: WebGLRenderingContext | null = null
    let tex: WebGLTexture | null = null
    const uniforms: Record<string, WebGLUniformLocation | null> = {}

    const initGL = () => {
      try {
        gl = canvas.getContext('webgl', {
          antialias: false,
          alpha: false,
          premultipliedAlpha: false,
        })
      } catch {
        gl = null
      }
      if (!gl) return false

      const compile = (type: number, src: string) => {
        const sh = gl!.createShader(type)
        if (!sh) return null
        gl!.shaderSource(sh, src)
        gl!.compileShader(sh)
        return gl!.getShaderParameter(sh, gl!.COMPILE_STATUS) ? sh : null
      }

      const vs = compile(gl.VERTEX_SHADER, VERT_SHADER)
      const fs = compile(gl.FRAGMENT_SHADER, FRAG_SHADER)
      if (!vs || !fs) return false

      const prog = gl.createProgram()
      if (!prog) return false
      gl.attachShader(prog, vs)
      gl.attachShader(prog, fs)
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false
      gl.useProgram(prog)

      const buf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buf)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      const loc = gl.getAttribLocation(prog, 'aPos')
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

      UNIFORM_NAMES.forEach((u) => {
        uniforms[u] = gl!.getUniformLocation(prog, u)
      })

      tex = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([18, 18, 22, 255])
      )
      return true
    }

    const uploadAtlas = () => {
      if (!gl || !tex) return
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas)
    }

    const resize = () => {
      W = wrap.clientWidth
      H = wrap.clientHeight
      if (!W || !H) return
      dpr = Math.min(2, window.devicePixelRatio || 1)
      vert = W < 810
      const pad = vert ? 16 : 24
      Object.assign(bend, vert ? BEND_CFG.col : BEND_CFG.desk)
      if (!bendEdges) {
        bend.mag = 0
        bend.lift = 0
        bend.vmag = 0
      }
      fade = [-2, -1, 1e6, 1e6 + 1]
      activeEl.style.fontSize = `${
        vert ? Math.max(26, Math.min(40, W * 0.076)) : Math.max(34, Math.min(62, W * 0.042))
      }px`

      if (vert) {
        gap = 18
        const logoBox = getLayerBounds('[data-gobo-layer="Logo"]')
        const introBox = getLayerBounds('[data-gobo-layer="Intro"]')
        const topBound = logoBox ? logoBox.bottom : 62
        const botBound = introBox ? introBox.top : H - 230
        labelEl.style.top = `${topBound + 12}px`
        labelEl.style.left = `${pad}px`
        S = Math.round(Math.max(150, Math.min(W * 0.62, 340, (botBound - topBound) * 0.5)))
        labH = (S * 64) / 512
        A0 = Math.round((topBound + botBound) / 2)
        C0 = Math.round(W / 2)
        lo = topBound - 30
        hi = botBound + 30
        fade = [topBound - 24, topBound + 56, botBound - 80, botBound - 4]
        CY = A0 + labH / 2
        Object.assign(activeEl.style, {
          left: `${pad}px`,
          right: 'auto',
          top: `${CY}px`,
          bottom: 'auto',
          writingMode: 'vertical-rl',
          transform: 'translateY(-50%) rotate(180deg)',
          textAlign: 'left',
        })
        vTrackEl.style.display = 'block'
        vTrackEl.style.top = `${CY - 80}px`
        vTrackEl.style.right = `${pad + 4}px`
      } else {
        gap = 14
        const g = computeHeroStripGeo(W, H)
        S = g.S
        CY = g.CY
        labH = (S * 64) / 512
        labelEl.style.top = `${CY - S / 2 - labH - 24}px`
        labelEl.style.left = `${pad}px`
        A0 = W / 2
        C0 = CY
        lo = 0
        hi = W
        Object.assign(activeEl.style, {
          left: 'auto',
          right: `${pad}px`,
          top: 'auto',
          bottom: '58px',
          writingMode: '',
          transform: '',
          textAlign: 'right',
        })
        vTrackEl.style.display = 'none'
      }

      stripState.geo = { W, H, S, CY, vert }
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      if (atlasReady && calcLabelPx() !== lastLabPx) {
        drawAtlasLabels()
        uploadAtlas()
      }
    }

    const unbend = (px: number, py: number, amount: number): [number, number] => {
      const A = vert ? py : px
      const X = vert ? px : py
      const hw = A < A0 ? A0 - lo : hi - A0
      const u = (A - A0) / hw
      const a = Math.abs(u)
      const sg = u < 0 ? -1 : 1
      const vy = (X - C0) / S
      const e0 = Math.max(0.2, bend.e0 - 0.1 * vy * vy)
      const t = smoothstep(e0, 1, a) * amount
      const span = Math.max(1 - e0, 0.001)
      const ex = Math.max(a - e0, 0) * amount
      const aq = a - (bend.mag * ex * ex) / (2 * span)
      const cl = C0 - sg * bend.lift * S * t * t
      const uA = A0 + sg * aq * hw
      const uX = C0 + (X - cl) / (1 + bend.vmag * t)
      return vert ? [uX, uA] : [uA, uX]
    }

    const baseDrift = Math.max(0, drift)
    let pos = 0
    let targetPos = 0
    let vel = 0
    let dragVel = 0
    let dragging = false
    let seeking = false
    let dragDist = 0
    let lastPX = 0
    let lastPY = 0
    let lastDragT = 0
    let driftPause = 1
    let wob = 0
    let shrink = 0
    let prevPos = 0
    let hoverIdx: number | null = null
    let hoverT = 0
    let hoverSeed = 0
    let startT = 0
    let ready = false
    let ptr: { x: number; y: number; onCanvas: boolean } | null = null
    let pillShown = false
    let pillX = 0
    let pillY = 0
    let tint: [number, number, number] = [0.16, 0.23, 1]
    let tintAmt = 0

    stripState.seek = (norm) => {
      if (norm === null) {
        seeking = false
        return
      }
      const total = stride() * count
      const cur = ((targetPos % total) + total) % total
      seeking = true
      vel = 0
      dragVel = 0
      targetPos += norm * total - cur
    }

    const wrapIndex = (k: number) => ((k % count) + count) % count
    const inStripBand = (px: number, py: number) => {
      const [ux, uy] = unbend(px, py, 1)
      return Math.abs((vert ? ux : uy) - C0) <= S / 2 + (vert ? 12 : labH + 12)
    }
    const hitTest = (px: number, py: number, amt: number) => {
      const [ux, uy] = unbend(px, py, amt)
      const st = stride()
      const s = (vert ? uy : ux) - A0 + pos
      const k = Math.round(s / st)
      const local = s - k * st - (vert ? labH / 2 : 0)
      const box = S * (1 - 0.07 * shrink)
      return Math.abs(local) <= box / 2 && Math.abs((vert ? ux : uy) - C0) <= box / 2 ? k : null
    }

    let lastTitleKey = 'none'
    let titleTimer = 0
    let curTitle = ''
    const setActiveTitle = (next: string) => {
      window.clearInterval(titleTimer)
      const from = curTitle
      if (reduced) {
        activeEl.textContent = curTitle = next
        return
      }
      let step = 0
      titleTimer = window.setInterval(() => {
        step++
        const p = step / 9
        const len = Math.round(from.length + (next.length - from.length) * Math.min(1, p * 1.8))
        const settle = Math.floor(Math.max(0, (p - 0.3) / 0.7) * next.length)
        let out = ''
        for (let i = 0; i < len; i++) {
          out +=
            next[i] === ' '
              ? ' '
              : i < settle && next[i]
                ? next[i]
                : GOBO_GLYPHS[Math.floor(Math.random() * GOBO_GLYPHS.length)]
        }
        activeEl.textContent = out
        if (step >= 9) {
          window.clearInterval(titleTimer)
          activeEl.textContent = next
        }
      }, 75)
      curTitle = next
    }

    const updateTitleForIndex = (idx: number | null) => {
      const key = idx === null ? 'none' : String(wrapIndex(idx))
      if (key !== lastTitleKey) {
        lastTitleKey = key
        setActiveTitle(idx === null ? '' : abbreviateStripTitle(projects[Number(key)]?.title || ''))
      }
    }

    // 11x11 pixel dissolve for the "Open" cursor pill
    let pillOrder: number[] = []
    let pillPhase = 0
    let pillDrawn = false
    const shufflePill = () => {
      pillOrder = Array.from({ length: 121 }, (_, i) => i)
      for (let i = pillOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[pillOrder[i], pillOrder[j]] = [pillOrder[j], pillOrder[i]]
      }
    }
    shufflePill()

    const drawPill = (target: number, dt: number) => {
      const prev = pillPhase
      pillPhase = reduced
        ? target
        : target > pillPhase
          ? Math.min(1, pillPhase + dt / 0.2)
          : Math.max(0, pillPhase - dt / 0.15)
      if (pillPhase === prev && pillDrawn) return
      const r = Math.min(2, window.devicePixelRatio || 1)
      if (pillCanvas.width !== 88 * r) {
        pillCanvas.width = 88 * r
        pillCanvas.height = 88 * r
      }
      pillCtx.setTransform(r, 0, 0, r, 0, 0)
      pillCtx.clearRect(0, 0, 88, 88)
      pillCtx.fillStyle = '#F3F3F1'
      const cells = Math.round((Math.round(pillPhase * 6) / 6) * pillOrder.length)
      for (let i = 0; i < cells; i++) {
        const idx = pillOrder[i]
        pillCtx.fillRect((idx % 11) * 8, Math.floor(idx / 11) * 8, 8, 8)
      }
      pillDrawn = true
    }

    // Input listeners
    if (vHitRef.current) {
      let vDrag = false
      const seekY = (cy: number) => {
        const rect = vTrackEl.getBoundingClientRect()
        stripState.seek?.(Math.max(0, Math.min(0.9999, (cy - rect.top) / rect.height)))
      }
      const expandTick = (onDrag: boolean) => {
        vTickEl.style.width = onDrag ? '27px' : '9px'
        vTickEl.style.height = onDrag ? '3px' : '1px'
        vTickEl.style.left = onDrag ? '-13px' : '-4px'
      }
      on(vHitRef.current, 'pointerdown', (ev) => {
        const e = ev as PointerEvent
        if (e.button === 0) {
          e.preventDefault()
          e.stopPropagation()
          vDrag = true
          expandTick(true)
          try {
            vHitRef.current?.setPointerCapture(e.pointerId)
          } catch {}
          seekY(e.clientY)
        }
      })
      on(vHitRef.current, 'pointermove', (ev) => {
        if (vDrag) seekY((ev as PointerEvent).clientY)
      })
      const endV = () => {
        if (vDrag) {
          vDrag = false
          expandTick(false)
          stripState.seek?.(null)
        }
      }
      on(vHitRef.current, 'pointerup', endV)
      on(vHitRef.current, 'pointercancel', endV)
    }

    on(canvas, 'pointerdown', (ev) => {
      const e = ev as PointerEvent
      if (e.button !== 0) return
      const rect = wrap.getBoundingClientRect()
      const isMouse = e.pointerType === 'mouse'
      if (!isMouse || inStripBand(e.clientX - rect.left, e.clientY - rect.top)) {
        if (!isMouse) ptr = null
        dragging = true
        dragDist = 0
        lastPX = e.clientX
        lastPY = e.clientY
        lastDragT = performance.now()
        dragVel = 0
        vel = 0
        try {
          canvas.setPointerCapture(e.pointerId)
        } catch {}
        canvas.style.cursor = 'grabbing'
      }
    })

    on(window, 'pointermove', (ev) => {
      const e = ev as PointerEvent
      if (e.pointerType === 'mouse') {
        const rect = wrap.getBoundingClientRect()
        ptr = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          onCanvas: e.target === canvas,
        }
      }
      if (!dragging) return
      const now = performance.now()
      const dtMs = Math.max(8, now - lastDragT)
      lastDragT = now
      const dx = e.clientX - lastPX
      const dy = e.pointerType !== 'mouse' || vert ? e.clientY - lastPY : 0
      lastPX = e.clientX
      lastPY = e.clientY
      const delta = vert
        ? Math.abs(dy) >= Math.abs(dx)
          ? dy
          : dx
        : Math.abs(dx) >= Math.abs(dy)
          ? dx
          : dy
      dragDist += Math.abs(delta)
      targetPos -= delta
      dragVel = dragVel * 0.6 + ((-delta / dtMs) * 1000) * 0.4
    })

    const endDrag = (ev: Event) => {
      const e = ev as PointerEvent
      if (!dragging) return
      dragging = false
      canvas.style.cursor = ''
      vel =
        performance.now() - lastDragT < 90
          ? Math.max(-5000, Math.min(5000, dragVel))
          : 0
      if (dragDist < 6 && e.type === 'pointerup') {
        const rect = wrap.getBoundingClientRect()
        const hit = hitTest(e.clientX - rect.left, e.clientY - rect.top, 1)
        if (hit !== null) {
          const proj = projects[wrapIndex(hit)]
          if (proj) onSelectProject(proj)
        }
      }
    }
    on(canvas, 'pointerup', endDrag)
    on(canvas, 'pointercancel', endDrag)
    on(document.documentElement, 'mouseleave', () => {
      ptr = null
    })

    // Couple horizontal trackpad/wheel gestures and vertical scroll softly to the curved strip
    let lastScrollY = window.scrollY
    on(
      window,
      'scroll',
      () => {
        const sy = window.scrollY
        const dy = sy - lastScrollY
        lastScrollY = sy
        if (sy < H * 1.2) {
          targetPos += dy * 0.45
        }
      },
      { passive: true }
    )

    on(
      canvas,
      'wheel',
      (ev) => {
        const e = ev as WheelEvent
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 1) {
          e.preventDefault()
          const mult = e.deltaMode === 1 ? 32 : 1
          vel = Math.max(-6000, Math.min(6000, vel + e.deltaX * mult * 5))
        }
      },
      { passive: false }
    )

    let lastFrameT = performance.now()
    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameT) / 1000))
      lastFrameT = now
      const intro = ready ? (now - startT) / 1000 : 0
      const timeS = now / 1000
      const f = dt * 60
      const spd = reduced || !ready ? 0 : baseDrift * smoothstep(1.6, 2.8, intro)
      const st = stride()
      const centerDist = () => Math.abs(pos - Math.round(pos / st) * st) / st

      driftPause += ((hoverIdx !== null && !isTouch ? 0 : 1) - driftPause) * (1 - 0.9 ** f)
      const autoAdvance = isTouch
        ? spd * 2.4 * (0.12 + 0.88 * smoothstep(0, 0.32, centerDist()))
        : spd * driftPause

      if (!dragging && !seeking) {
        vel *= 0.5 ** (dt / 0.5)
        if (Math.abs(vel) < 1) vel = 0
        targetPos += (autoAdvance + vel) * dt
      }
      pos += (targetPos - pos) * (1 - (dragging || seeking ? 0.55 : 0.35) ** f)

      const instantVel = (pos - prevPos) / dt
      const speedNorm = Math.min(1, Math.abs(instantVel) / 2600)
      prevPos = pos
      shrink += (speedNorm - shrink) * (speedNorm > shrink ? 0.25 : 0.06) * f
      wob += (speedNorm - wob) * 0.12 * f
      stripState.pos = pos
      stripState.stride = st
      stripState.n = count

      const bendAmt = reduced ? 1 : smoothstep(0.3, 1.7, intro)
      let nextHover: number | null = null
      if (intro > 1.6) {
        if (isTouch) {
          nextHover = centerDist() < 0.32 ? Math.round(pos / st) : null
        } else if (!dragging && ptr && ptr.onCanvas) {
          nextHover = hitTest(ptr.x, ptr.y, bendAmt)
        }
      }

      if (nextHover !== null && nextHover !== hoverIdx) {
        hoverSeed = Math.random() * 100
        hoverT = 0
      }
      hoverIdx = nextHover
      hoverT = hoverIdx === null ? Math.max(0, hoverT - dt / 0.25) : Math.min(1, hoverT + dt / 0.5)
      if (intro > 1.6 && (hoverIdx !== null || !isTouch)) {
        updateTitleForIndex(hoverIdx)
      }

      const targetTint = hoverIdx === null ? null : projects[wrapIndex(hoverIdx)]?.tintRgb
      tintAmt += ((targetTint ? 1 : 0) - tintAmt) * 0.04 * f
      if (targetTint) {
        for (let i = 0; i < 3; i++) tint[i] += (targetTint[i] - tint[i]) * 0.08 * f
      }

      const showPill = !isTouch && hoverIdx !== null && !dragging && !!ptr && ptr.onCanvas
      if (showPill !== pillShown) {
        pillShown = showPill
        pillEl.setAttribute('data-show', showPill ? '1' : '0')
        if (showPill && pillPhase === 0) shufflePill()
        if (showPill && ptr) {
          pillX = ptr.x
          pillY = ptr.y
        }
      }
      drawPill(showPill ? 1 : 0, dt)

      if (!dragging) {
        canvas.style.cursor = pillShown
          ? 'none'
          : !isTouch && ptr && ptr.onCanvas && inStripBand(ptr.x, ptr.y)
            ? 'grab'
            : ''
      }
      if (ptr) {
        const a = reduced ? 1 : 1 - 0.55 ** f
        pillX += (ptr.x - pillX) * a
        pillY += (ptr.y - pillY) * a
        pillEl.style.transform = `translate(${pillX.toFixed(1)}px, ${pillY.toFixed(1)}px) translate(-50%, -50%)`
      }

      if (gl) {
        gl.viewport(0, 0, canvas.width, canvas.height)
        gl.uniform2f(uniforms.uRes, W, H)
        gl.uniform1f(uniforms.uDpr, dpr)
        gl.uniform1i(uniforms.uAtlas, 0)
        gl.uniform2f(uniforms.uGrid, atlasCols, atlasRows)
        gl.uniform1f(uniforms.uN, count)
        gl.uniform1f(uniforms.uOffset, pos)
        gl.uniform1f(uniforms.uS, S)
        gl.uniform1f(uniforms.uGap, gap)
        gl.uniform1f(uniforms.uLabH, labH)
        gl.uniform1f(uniforms.uRad, 6)
        gl.uniform1f(uniforms.uVert, vert ? 1 : 0)
        gl.uniform1f(uniforms.uA0, A0)
        gl.uniform1f(uniforms.uC0, C0)
        gl.uniform1f(uniforms.uLo, lo)
        gl.uniform1f(uniforms.uHi, hi)
        gl.uniform1f(uniforms.uStride, st)
        gl.uniform4f(uniforms.uFade, fade[0], fade[1], fade[2], fade[3])
        gl.uniform1f(uniforms.uShrink, reduced ? 0 : shrink)
        gl.uniform1f(uniforms.uTime, reduced ? 12 : timeS)
        gl.uniform1f(uniforms.uIntro, reduced ? 99 : intro)
        gl.uniform1f(uniforms.uWob, reduced ? 0 : 1.6 + 9 * wob)
        gl.uniform1f(uniforms.uE0, bend.e0)
        gl.uniform1f(uniforms.uMag, bend.mag)
        gl.uniform1f(uniforms.uLift, bend.lift * S)
        gl.uniform1f(uniforms.uVMag, bend.vmag)
        gl.uniform1f(uniforms.uBendAmt, bendAmt)
        gl.uniform3f(uniforms.uCube, 0.95, 0.95, 0.94)
        gl.uniform3f(uniforms.uLabel, 0.86, 0.86, 0.85)
        gl.uniform3fv(uniforms.uTint, tint)
        gl.uniform1f(uniforms.uTintAmt, tintAmt)
        gl.uniform1f(uniforms.uHover, hoverIdx === null ? -1e4 : hoverIdx)
        gl.uniform1f(uniforms.uHoverT, hoverT)
        gl.uniform1f(uniforms.uSeed, hoverSeed)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      }

      if (vert) {
        const total = st * count
        const norm = (((pos % total) + total) % total) / total
        vTickEl.style.transform = `translateY(${(norm * 159).toFixed(1)}px)`
      }
    }

    const loop = (now: number) => {
      if (stopped) return
      render(now)
      raf = requestAnimationFrame(loop)
    }

    if (!initGL()) {
      setFallback(true)
    }

    resize()
    drawAtlasTiles()
    document.fonts?.ready.then(() => {
      if (stopped) return
      drawAtlasLabels()
      uploadAtlas()
      atlasReady = true
      ready = true
      startT = performance.now() + (reduced ? -99e3 : 350)
      resize()
    })

    // Fallback immediate start in case fonts already loaded
    drawAtlasLabels()
    uploadAtlas()
    atlasReady = true
    ready = true
    startT = performance.now() + (reduced ? -99e3 : 350)

    raf = requestAnimationFrame(loop)

    const ro = new ResizeObserver(() => resize())
    ro.observe(wrap)

    return () => {
      stopped = true
      cancelAnimationFrame(raf)
      window.clearInterval(titleTimer)
      ro.disconnect()
      cleanups.forEach((fn) => fn())
      try {
        gl?.getExtension('WEBGL_lose_context')?.loseContext()
      } catch {}
      stripState.geo = null
      stripState.seek = null
    }
  }, [projects, drift, bendEdges, motion, onSelectProject])

  return (
    <div
      ref={wrapRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: '#0b0a0f',
        touchAction: 'pan-y',
      }}
    >
      <canvas
        ref={canvasRef}
        tabIndex={0}
        aria-label="Selected projects. Drag or click to explore."
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          outline: 'none',
          touchAction: 'pan-y',
        }}
      />

      {fallback && (
        <div
          style={{
            position: 'absolute',
            top: '32%',
            left: 24,
            right: 24,
            display: 'flex',
            gap: 14,
            justifyContent: 'center',
          }}
        >
          {projects.map((p) => (
            <button
              key={p.number}
              type="button"
              onClick={() => onSelectProject(p)}
              style={{
                width: 220,
                height: 220,
                borderRadius: 6,
                background: '#17161c',
                border: '1px solid rgba(255,255,255,0.14)',
                color: '#f3f3f1',
                padding: 16,
                textAlign: 'left',
                cursor: 'pointer',
              }}
            >
              <div className="gobo-kicker-type">{p.number}</div>
              <div style={{ marginTop: 8, fontSize: 18 }}>{p.title}</div>
            </button>
          ))}
        </div>
      )}

      <p
        ref={labelRef}
        data-gobo-anim=""
        style={{
          fontFamily: 'var(--font-geist-mono)',
          textTransform: 'uppercase',
          margin: 0,
          position: 'absolute',
          left: 24,
          top: 0,
          fontSize: 11,
          letterSpacing: '0.03em',
          lineHeight: 1.15,
          color: '#8E8D94',
          zIndex: 4,
          animation: 'goboFadeUp 0.9s cubic-bezier(0.22, 0.31, 0, 1) 1.1s both',
        }}
      >
        {label} ({String(projects.length).padStart(2, '0')})
      </p>

      <div
        ref={activeTitleRef}
        aria-live="polite"
        style={{
          fontFamily: 'var(--font-geist-mono)',
          textTransform: 'uppercase',
          margin: 0,
          position: 'absolute',
          right: 24,
          bottom: 58,
          zIndex: 4,
          fontWeight: 500,
          lineHeight: 0.8,
          letterSpacing: '-0.02em',
          whiteSpace: 'pre',
          pointerEvents: 'none',
          color: '#F3F3F1',
          minHeight: '0.8em',
        }}
      />

      {/* Mobile vertical scrub bar */}
      <div
        ref={vTrackRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: 20,
          width: 1,
          height: 160,
          background: 'rgba(255, 255, 255, 0.14)',
          zIndex: 4,
          display: 'none',
        }}
      >
        <i
          ref={vTickRef}
          style={{
            position: 'absolute',
            left: -4,
            top: 0,
            width: 9,
            height: 1,
            background: '#F3F3F1',
            transition:
              'width 0.22s cubic-bezier(0.22, 0.31, 0, 1), height 0.22s cubic-bezier(0.22, 0.31, 0, 1), left 0.22s cubic-bezier(0.22, 0.31, 0, 1)',
          }}
        />
        <span
          ref={vHitRef}
          style={{
            position: 'absolute',
            left: -20,
            right: -18,
            top: -24,
            bottom: -24,
            touchAction: 'none',
            cursor: 'grab',
          }}
        />
      </div>

      {/* Custom pixelating "OPEN" cursor pill */}
      <div
        ref={pillRef}
        aria-hidden="true"
        data-show="0"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          zIndex: 40,
          width: 88,
          height: 88,
          pointerEvents: 'none',
        }}
      >
        <canvas
          ref={pillCanvasRef}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        />
        <b
          className="gobo-open-label"
          style={{
            fontFamily: 'var(--font-geist-mono)',
            textTransform: 'uppercase',
            margin: 0,
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            fontSize: 12,
            fontWeight: 500,
            letterSpacing: '0.06em',
            color: '#0b0a0f',
          }}
        >
          {openLabel}
        </b>
      </div>
    </div>
  )
}

export const StripProgress: React.FC = () => {
  const wrapRef = useRef<HTMLDivElement>(null)
  const tickRef = useRef<HTMLElement>(null)
  const draggingRef = useRef(false)
  const posRef = useRef(0)
  const [mode, setMode] = useState<'rest' | 'over' | 'drag'>('rest')

  useEffect(() => {
    let raf = 0
    let stopped = false
    const loop = () => {
      if (stopped) return
      const wrap = wrapRef.current
      const tick = tickRef.current
      if (wrap && tick) {
        const total = stripState.stride * stripState.n
        const norm = total > 0 ? (((stripState.pos % total) + total) % total) / total : 0
        posRef.current = norm
        tick.style.transform = `translateX(${(norm * Math.max(1, wrap.clientWidth - 1)).toFixed(1)}px)`
        wrap.setAttribute('aria-valuenow', String(Math.round(norm * 100)))
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      stopped = true
      cancelAnimationFrame(raf)
      document.documentElement.style.cursor = ''
    }
  }, [])

  const seekClientX = (cx: number) => {
    const wrap = wrapRef.current
    if (!wrap) return
    const rect = wrap.getBoundingClientRect()
    const norm = Math.max(0, Math.min(0.9999, (cx - rect.left) / rect.width))
    stripState.seek?.(norm)
  }

  const w = mode === 'drag' ? 3 : mode === 'over' ? 2 : 1
  const h = mode === 'drag' ? 27 : mode === 'over' ? 17 : 9
  const ease = 'cubic-bezier(0.22, 0.31, 0, 1)'

  return (
    <div
      ref={wrapRef}
      role="slider"
      tabIndex={0}
      aria-label="Scroll the projects strip"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          stripState.seek?.(Math.max(0, Math.min(0.9999, posRef.current + (e.key === 'ArrowRight' ? 0.05 : -0.05))))
          stripState.seek?.(null)
        }
      }}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        pointerEvents: 'auto',
        outline: 'none',
      }}
    >
      <b
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: '50%',
          height: 1,
          background: mode === 'rest' ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.42)',
          transition: 'background 0.2s',
        }}
      />
      <i ref={tickRef} style={{ position: 'absolute', left: 0, top: '50%', width: 0, height: 0 }}>
        <b
          style={{
            position: 'absolute',
            left: -w / 2 + 0.5,
            top: -h / 2 + 0.5,
            width: w,
            height: h,
            background: '#F3F3F1',
            transition: `width 0.22s ${ease}, height 0.22s ${ease}, left 0.22s ${ease}, top 0.22s ${ease}`,
          }}
        />
      </i>
      <span
        onPointerDown={(e) => {
          e.preventDefault()
          draggingRef.current = true
          try {
            e.currentTarget.setPointerCapture(e.pointerId)
          } catch {}
          setMode('drag')
          document.documentElement.style.cursor = 'grabbing'
          seekClientX(e.clientX)
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) seekClientX(e.clientX)
        }}
        onPointerUp={(e) => {
          if (!draggingRef.current) return
          draggingRef.current = false
          document.documentElement.style.cursor = ''
          stripState.seek?.(null)
          setMode(e.pointerType !== 'touch' ? 'over' : 'rest')
        }}
        onPointerCancel={() => {
          if (!draggingRef.current) return
          draggingRef.current = false
          document.documentElement.style.cursor = ''
          stripState.seek?.(null)
          setMode('rest')
        }}
        onPointerEnter={() => {
          if (!draggingRef.current) setMode('over')
        }}
        onPointerLeave={() => {
          if (!draggingRef.current) setMode('rest')
        }}
        style={{
          position: 'absolute',
          left: -14,
          right: -14,
          top: -18,
          bottom: -18,
          cursor: mode === 'drag' ? 'grabbing' : 'grab',
          touchAction: 'none',
        }}
      />
    </div>
  )
}
