import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, MotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { PORTFOLIO_DATA, ProjectEntry } from '../data/resume'
import { GOBO_EASE } from '../utils/decodeText'
import { BracketButton } from './BracketButton'
import { GroundBackdrop } from './GroundBackdrop'

const PANEL_META = [
  { id: 'education', number: '01', label: 'Education' },
  { id: 'projects', number: '02', label: 'Projects' },
  { id: 'skills', number: '03', label: 'Skills' },
  { id: 'certifications', number: '04', label: 'Certifications' },
  { id: 'achievements', number: '05', label: 'Achievements' },
] as const

const ProjectArtworkCanvas: React.FC<{ project: ProjectEntry; expanded?: boolean }> = ({
  project,
  expanded = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const w = 640
    const h = expanded ? 260 : 400
    canvas.width = w
    canvas.height = h

    ctx.fillStyle = '#14131a'
    ctx.fillRect(0, 0, w, h)

    const [r, g, b] = project.tintRgb.map((v) => Math.round(v * 255))
    const grad = ctx.createRadialGradient(w * 0.28, h * 0.25, 20, w * 0.5, h * 0.55, w * 0.85)
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.16)`)
    grad.addColorStop(0.5, 'rgba(34, 33, 42, 0.34)')
    grad.addColorStop(1, 'rgba(11, 10, 15, 0.96)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
    ctx.lineWidth = 1
    for (let i = 1; i < 4; i++) {
      const gx = Math.round((w / 4) * i) + 0.5
      const gy = Math.round((h / 4) * i) + 0.5
      ctx.beginPath()
      ctx.moveTo(gx, 20)
      ctx.lineTo(gx, h - 20)
      ctx.stroke()

      ctx.beginPath()
      ctx.moveTo(20, gy)
      ctx.lineTo(w - 20, gy)
      ctx.stroke()
    }

    ctx.save()
    ctx.strokeStyle = 'rgba(243, 243, 241, 0.48)'
    ctx.lineWidth = 1.4
    const cx = w / 2
    const cy = h / 2
    if (project.number === '01') {
      ctx.beginPath()
      ctx.arc(cx - 30, cy, 52, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(cx + 30, cy, 52, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = '#F3F3F1'
      ctx.beginPath()
      ctx.arc(cx, cy, 4, 0, Math.PI * 2)
      ctx.fill()
    } else if (project.number === '02') {
      for (let k = -1; k <= 1; k++) {
        ctx.strokeRect(cx - 78 + k * 20, cy - 38 + k * 16, 134, 62)
      }
    } else {
      ctx.strokeRect(cx - 82, cy - 44, 164, 88)
      ctx.beginPath()
      ctx.moveTo(cx - 68, cy - 34)
      ctx.lineTo(cx + 68, cy + 34)
      ctx.moveTo(cx - 68, cy + 34)
      ctx.lineTo(cx + 68, cy - 34)
      ctx.stroke()
    }
    ctx.restore()

    ctx.fillStyle = '#F3F3F1'
    ctx.font = `500 16px 'Geist Mono', monospace`
    ctx.textAlign = 'left'
    ctx.fillText(project.number, 24, 36)

    ctx.fillStyle = '#8E8D94'
    ctx.font = `400 13px 'Geist Mono', monospace`
    ctx.textAlign = 'right'
    ctx.fillText(project.architectureTag, w - 24, 36)

    const sheen = ctx.createLinearGradient(0, 0, w, h)
    sheen.addColorStop(0, 'rgba(255,255,255,0.07)')
    sheen.addColorStop(0.55, 'rgba(255,255,255,0)')
    sheen.addColorStop(1, 'rgba(0,0,0,0.2)')
    ctx.fillStyle = sheen
    ctx.fillRect(0, 0, w, h)
  }, [project, expanded])

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        objectFit: 'cover',
      }}
    />
  )
}

interface CurvedHorizontalPanelProps {
  index: number
  total: number
  progress: MotionValue<number>
  children: React.ReactNode
}

const CurvedHorizontalPanel: React.FC<CurvedHorizontalPanelProps> = ({
  index,
  total,
  progress,
  children,
}) => {
  const step = 1 / Math.max(1, total - 1)
  const center = index * step
  const leftEdge = center - step
  const rightEdge = center + step

  // Gobo-inspired optical edge curve: rotates, lifts parabolically, and compresses at outer edges
  const rotateY = useTransform(progress, [leftEdge, center, rightEdge], [11, 0, -11])
  const y = useTransform(progress, [leftEdge, center, rightEdge], [-18, 0, -18])
  const scale = useTransform(progress, [leftEdge, center, rightEdge], [0.94, 1, 0.94])
  const opacity = useTransform(progress, [leftEdge, center, rightEdge], [0.42, 1, 0.42])

  return (
    <div
      style={{
        width: '100%',
        flex: '0 0 100%',
        height: '100%',
        padding: '0 24px',
        perspective: 1400,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <motion.div
        className="gobo-curved-panel"
        style={{
          width: '100%',
          height: '100%',
          maxHeight: 'calc(100vh - 164px)',
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: '24px 30px',
          background:
            'linear-gradient(180deg, rgba(20, 19, 26, 0.72) 0%, rgba(11, 10, 15, 0.86) 100%)',
          backdropFilter: 'blur(8px)',
          rotateY,
          y,
          scale,
          opacity,
          transformStyle: 'preserve-3d',
          willChange: 'transform, opacity',
        }}
      >
        {children}
      </motion.div>
    </div>
  )
}

interface ResumeSectionsProps {
  expandedProjectNumber: string | null
  onToggleProject: (num: string | null) => void
  onJumpToPanelRef?: React.MutableRefObject<((panelIndex: number, instant?: boolean) => void) | null>
}

export const ResumeSections: React.FC<ResumeSectionsProps> = ({
  expandedProjectNumber,
  onToggleProject,
  onJumpToPanelRef,
}) => {
  const [projectView, setProjectView] = useState<'grid' | 'list'>('grid')
  const [activeSkillIdx, setActiveSkillIdx] = useState<number>(0)
  const [activePanel, setActivePanel] = useState<number>(0)
  const [isDesktopOrTablet, setIsDesktopOrTablet] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 810 : true
  )

  const trackRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const scrubbingRef = useRef(false)

  useEffect(() => {
    const onResize = () => {
      setIsDesktopOrTablet(window.innerWidth >= 810)
    }
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.45,
  })

  const trackX = useTransform(
    smoothProgress,
    [0, 0.04, 0.21, 0.29, 0.46, 0.54, 0.71, 0.79, 0.96, 1],
    ['0%', '0%', '-100%', '-100%', '-200%', '-200%', '-300%', '-300%', '-400%', '-400%']
  )
  const tickLeft = useTransform(smoothProgress, [0, 1], ['0%', '100%'])

  useEffect(() => {
    return scrollYProgress.on('change', (v) => {
      const idx = Math.min(4, Math.max(0, Math.round(v * 4)))
      setActivePanel(idx)
    })
  }, [scrollYProgress])

  const scrollToPanelIndex = (idx: number, instant = false) => {
    const el = trackRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const startY = window.scrollY + rect.top
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight)
    const targetY = startY + (idx / 4) * scrollable
    window.scrollTo({ top: targetY, behavior: (instant ? 'instant' : 'smooth') as ScrollBehavior })
  }

  useEffect(() => {
    if (onJumpToPanelRef) {
      onJumpToPanelRef.current = (idx: number, instant = false) => {
        if (window.innerWidth >= 810) {
          scrollToPanelIndex(idx, instant)
        } else {
          const targetId = PANEL_META[idx]?.id
          if (targetId) {
            document.getElementById(targetId)?.scrollIntoView({
              behavior: (instant ? 'instant' : 'smooth') as ScrollBehavior,
            })
          }
        }
      }
    }
  }, [onJumpToPanelRef])

  const scrubToClientX = (clientX: number) => {
    const bar = progressBarRef.current
    const el = trackRef.current
    if (!bar || !el) return
    const rect = bar.getBoundingClientRect()
    const norm = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    const trackRect = el.getBoundingClientRect()
    const startY = window.scrollY + trackRect.top
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight)
    window.scrollTo({ top: startY + norm * scrollable, behavior: 'auto' })
  }

  // Reusable Panel Content Renderers (preserve 100% of resume content)
  const renderEducationContent = () => (
    <section id={isDesktopOrTablet ? undefined : 'education'} style={{ width: '100%' }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: 10,
        }}
      >
        <h2 className="gobo-page-h1" style={{ margin: 0 }}>
          Education
        </h2>
        <p className="gobo-nav-type" style={{ margin: 0, color: 'var(--gobo-muted)' }}>
          ({String(PORTFOLIO_DATA.education.length).padStart(2, '0')})
        </p>
      </div>

      <div
        style={{
          paddingTop: 22,
          paddingBottom: 22,
          borderBottom: '1px solid var(--gobo-border)',
        }}
      >
        <p className="gobo-lead-p" style={{ margin: 0, maxWidth: 640, color: 'var(--gobo-muted)' }}>
          Academic foundation in computer science, systems engineering, and quantitative problem solving.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(50px, 1fr))',
          gap: '40px 32px',
          paddingTop: 40,
        }}
        className="max-[809px]:!grid-cols-1 max-[809px]:!gap-8"
      >
        {PORTFOLIO_DATA.education.map((edu, idx) => (
          <article
            key={edu.institution}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              paddingTop: isDesktopOrTablet && idx === 1 ? 48 : 20,
              borderTop: '1px solid var(--gobo-border)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <span className="gobo-kicker-type" style={{ color: 'var(--gobo-ink)' }}>
                {edu.duration}
              </span>
              <span className="gobo-kicker-type">{edu.location}</span>
            </div>

            <h3 className="gobo-card-h3" style={{ margin: 0 }}>
              {edu.institution}
            </h3>

            <p className="gobo-lead-p" style={{ margin: 0, color: 'var(--gobo-muted)' }}>
              {edu.degree}
            </p>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                paddingTop: 4,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  background: 'var(--gobo-ink)',
                  display: 'inline-block',
                }}
              />
              <span className="gobo-nav-type" style={{ color: 'var(--gobo-ink)' }}>
                {edu.metricLabel}: {edu.metricValue}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  )

  const renderProjectsContent = () => (
    <section id={isDesktopOrTablet ? undefined : 'projects'} style={{ width: '100%' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 24,
          flexWrap: 'wrap',
          paddingBottom: 16,
          borderBottom: '1px solid var(--gobo-border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <h2
            className="gobo-page-h1"
            style={{
              margin: 0,
              fontSize: isDesktopOrTablet ? 'clamp(48px, 4.8vw, 68px)' : undefined,
            }}
          >
            Projects
          </h2>
          <p className="gobo-nav-type" style={{ margin: 0, color: 'var(--gobo-muted)' }}>
            ({String(PORTFOLIO_DATA.projects.length).padStart(2, '0')})
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <BracketButton
            text="Grid"
            btnHeight={32}
            fontSize={13}
            spread={5}
            caret={false}
            open={projectView === 'grid'}
            ink={projectView === 'grid' ? '#F3F3F1' : '#8E8D94'}
            onClick={() => setProjectView('grid')}
          />
          <BracketButton
            text="List"
            btnHeight={32}
            fontSize={13}
            spread={5}
            caret={false}
            open={projectView === 'list'}
            ink={projectView === 'list' ? '#F3F3F1' : '#8E8D94'}
            onClick={() => setProjectView('list')}
          />
        </div>
      </div>

      {projectView === 'grid' ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(50px, 1fr))',
            gap: '24px 22px',
            paddingTop: 22,
          }}
          className="max-[1199px]:!grid-cols-2 max-[809px]:!grid-cols-1 max-[809px]:!gap-8"
        >
          {PORTFOLIO_DATA.projects.map((proj) => {
            const isOpen = expandedProjectNumber === proj.number
            return (
              <article
                key={proj.number}
                id={`project-${proj.number}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <span className="gobo-kicker-type" style={{ color: 'var(--gobo-ink)' }}>
                    {proj.number} · {proj.title}
                  </span>
                  <span className="gobo-kicker-type">{proj.date ?? proj.category}</span>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleProject(isOpen ? null : proj.number)}
                  aria-expanded={isOpen}
                  style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '21 / 10',
                    borderRadius: 6,
                    overflow: 'hidden',
                    border: `1px solid ${
                      isOpen ? 'rgba(243, 243, 241, 0.45)' : 'rgba(255, 255, 255, 0.14)'
                    }`,
                    padding: 0,
                    background: '#14131a',
                    cursor: 'pointer',
                    transition:
                      'transform 0.45s cubic-bezier(0.22, 0.31, 0, 1), border-color 0.3s ease',
                  }}
                  className="hover:-translate-y-1"
                >
                  <ProjectArtworkCanvas project={proj} />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(to top, rgba(11,10,15,0.75) 0%, transparent 45%)',
                      pointerEvents: 'none',
                    }}
                  />
                  <span
                    className="gobo-kicker-type"
                    style={{
                      position: 'absolute',
                      left: 14,
                      bottom: 10,
                      color: '#F3F3F1',
                    }}
                  >
                    {isOpen ? '[ Hide details ]' : '[ View details ]'}
                  </span>
                </button>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <h3
                    className="gobo-item-h3"
                    style={{ margin: 0, cursor: 'pointer', fontSize: 21 }}
                    onClick={() => onToggleProject(isOpen ? null : proj.number)}
                  >
                    {proj.title}
                  </h3>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 10px' }}>
                    {proj.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="gobo-kicker-type"
                        style={{ color: 'var(--gobo-ink)' }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <ul
                    style={{
                      margin: 0,
                      padding: 0,
                      listStyle: 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 5,
                    }}
                  >
                    {proj.bullets.map((bullet, bIdx) => (
                      <li
                        key={bIdx}
                        className="gobo-body-p"
                        style={{
                          fontSize: 13.5,
                          lineHeight: '1.4em',
                          color: isOpen ? 'var(--gobo-ink)' : 'var(--gobo-muted)',
                          transition: 'color 0.3s ease',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 8,
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            width: 4,
                            height: 4,
                            background: isOpen ? 'var(--gobo-ink)' : 'var(--gobo-muted)',
                            marginTop: 7,
                            flex: 'none',
                          }}
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.35, ease: GOBO_EASE }}
                        style={{
                          overflow: 'hidden',
                          borderTop: '1px solid var(--gobo-border)',
                          paddingTop: 10,
                          marginTop: 4,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 12,
                            flexWrap: 'wrap',
                          }}
                        >
                          <span className="gobo-kicker-type">
                            PROJECT {proj.number} · {proj.architectureTag}
                          </span>
                          {proj.date && (
                            <span className="gobo-kicker-type" style={{ color: '#F3F3F1' }}>
                              {proj.date}
                            </span>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div style={{ paddingTop: 18 }}>
          {PORTFOLIO_DATA.projects.map((proj) => {
            const isOpen = expandedProjectNumber === proj.number
            return (
              <div
                key={proj.number}
                id={`project-${proj.number}`}
                style={{
                  borderBottom: '1px solid var(--gobo-border)',
                  padding: '20px 0',
                }}
              >
                <button
                  type="button"
                  onClick={() => onToggleProject(isOpen ? null : proj.number)}
                  aria-expanded={isOpen}
                  style={{
                    width: '100%',
                    background: 'none',
                    border: 0,
                    padding: 0,
                    display: 'grid',
                    gridTemplateColumns: '54px 1.4fr 1.2fr 140px auto',
                    alignItems: 'center',
                    gap: 16,
                    textAlign: 'left',
                    cursor: 'pointer',
                    color: 'var(--gobo-ink)',
                  }}
                  className="max-[809px]:!grid-cols-1 max-[809px]:!gap-2"
                >
                  <span className="gobo-kicker-type" style={{ color: 'var(--gobo-ink)' }}>
                    {proj.number}
                  </span>
                  <span className="gobo-item-h3">{proj.title}</span>
                  <span className="gobo-kicker-type">{proj.technologies.join(' · ')}</span>
                  <span className="gobo-kicker-type">{proj.date ?? 'FULL STACK'}</span>
                  <span className="gobo-kicker-type" style={{ color: 'var(--gobo-ink)' }}>
                    {isOpen ? '[ – ]' : '[ + ]'}
                  </span>
                </button>

                <div
                  style={{
                    paddingTop: 10,
                    paddingLeft: 70,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                  className="max-[809px]:!pl-0"
                >
                  {proj.bullets.map((b, i) => (
                    <p
                      key={i}
                      className="gobo-body-p"
                      style={{ margin: 0, fontSize: 15, color: 'var(--gobo-muted)' }}
                    >
                      — {b}
                    </p>
                  ))}
                </div>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.35, ease: GOBO_EASE }}
                      style={{ overflow: 'hidden', paddingLeft: 70, paddingTop: 14 }}
                      className="max-[809px]:!pl-0"
                    >
                      <div
                        style={{
                          maxWidth: 380,
                          aspectRatio: '2 / 1',
                          borderRadius: 6,
                          overflow: 'hidden',
                          border: '1px solid var(--gobo-border)',
                        }}
                      >
                        <ProjectArtworkCanvas project={proj} expanded />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )

  const renderSkillsContent = () => (
    <section
      id={isDesktopOrTablet ? undefined : 'skills'}
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 32,
        width: '100%',
      }}
      className="max-[1199px]:!flex-col"
    >
      <div
        style={{
          flex: '4 0 0',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
        className="max-[1199px]:!flex-none max-[1199px]:w-full"
      >
        <p className="gobo-kicker-type" style={{ margin: 0 }}>
          Technical Skills ({String(PORTFOLIO_DATA.skills.length).padStart(2, '0')})
        </p>
        <h2 className="gobo-section-h2" style={{ margin: 0 }}>
          Core stack &amp; CS foundations.
        </h2>
        <p
          className="gobo-body-p"
          style={{ margin: 0, color: 'var(--gobo-muted)', maxWidth: 360 }}
        >
          Hover any discipline to inspect languages, frameworks, databases, cloud, developer tools, coursework, and soft skills.
        </p>
      </div>

      <div
        className="gobo-skill-list max-[1199px]:!flex-none max-[1199px]:w-full"
        data-has-active="1"
        style={{
          flex: '8 0 0',
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {PORTFOLIO_DATA.skills.map((group, idx) => {
          const isOn = activeSkillIdx === idx
          return (
            <div
              key={group.category}
              className="gobo-skill-row max-[809px]:!flex-col max-[809px]:!items-start max-[809px]:!gap-2"
              data-on={isOn ? '1' : '0'}
              onMouseEnter={() => setActiveSkillIdx(idx)}
              onFocus={() => setActiveSkillIdx(idx)}
              tabIndex={0}
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                gap: 20,
                padding: '15px 0',
                borderTop: '1px solid var(--gobo-border)',
                borderBottom:
                  idx === PORTFOLIO_DATA.skills.length - 1
                    ? '1px solid var(--gobo-border)'
                    : undefined,
                outline: 'none',
              }}
            >
              <h3
                className="gobo-card-h3 gobo-skill-name"
                style={{ margin: 0, flex: '0 0 auto', fontSize: 34 }}
              >
                {group.category}
              </h3>
              <p
                className="gobo-kicker-type max-[809px]:!text-left"
                style={{
                  margin: 0,
                  flex: '1 1 0',
                  minWidth: 0,
                  color: isOn ? 'var(--gobo-ink)' : 'var(--gobo-muted)',
                  textAlign: 'right',
                  lineHeight: 1.5,
                  wordBreak: 'break-word',
                  transition: 'color 0.3s ease',
                }}
              >
                {group.items.join(' · ')}
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )

  const renderCertificationsContent = () => (
    <section
      id={isDesktopOrTablet ? undefined : 'certifications'}
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 32,
        width: '100%',
      }}
      className="max-[1199px]:!flex-col max-[1199px]:!gap-8"
    >
      <div style={{ flex: '4 0 0' }} className="max-[1199px]:!flex-none max-[1199px]:w-full">
        <p className="gobo-kicker-type" style={{ margin: '0 0 14px' }}>
          Verified Credentials ({String(PORTFOLIO_DATA.certifications.length).padStart(2, '0')})
        </p>
        <h2 className="gobo-section-h2" style={{ margin: 0 }}>
          Certifications.
        </h2>
      </div>

      <div
        style={{
          flex: '8 0 0',
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(50px, 1fr))',
          gap: '22px 24px',
          paddingTop: 12,
        }}
        className="max-[1199px]:!flex-none max-[1199px]:w-full max-[809px]:!grid-cols-1 max-[809px]:!gap-4"
      >
        {PORTFOLIO_DATA.certifications.map((cert) => (
          <div
            key={cert.title}
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'flex-start',
              gap: 14,
              padding: '28px 0',
              borderTop: '1px solid var(--gobo-border)',
              borderBottom: '1px solid var(--gobo-border)',
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: 8,
                height: 8,
                marginTop: 10,
                background: 'var(--gobo-ink)',
                flex: 'none',
              }}
            />
            <p className="gobo-lead-p" style={{ margin: 0 }}>
              {cert.title}
            </p>
          </div>
        ))}
      </div>
    </section>
  )

  const renderAchievementsContent = () => (
    <section id={isDesktopOrTablet ? undefined : 'achievements'} style={{ width: '100%' }}>
      <div
        style={{
          paddingBottom: 32,
          borderBottom: '1px solid var(--gobo-border)',
        }}
      >
        <p className="gobo-kicker-type" style={{ margin: '0 0 16px' }}>
          Leadership &amp; Achievements ({String(PORTFOLIO_DATA.achievements.length).padStart(2, '0')})
        </p>
        <h2 className="gobo-section-h2" style={{ margin: 0, maxWidth: 940 }}>
          Competitive engineering &amp; interdisciplinary research.
        </h2>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(50px, 1fr))',
          gap: '48px 32px',
          paddingTop: 40,
        }}
        className="max-[809px]:!grid-cols-1 max-[809px]:!gap-8 max-[809px]:!pt-8"
      >
        {PORTFOLIO_DATA.achievements.map((item, idx) => (
          <article
            key={item.title}
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 18,
              paddingTop: isDesktopOrTablet && idx === 1 ? 40 : 0,
              borderTop: '1px solid var(--gobo-border)',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 20 }}>
              <span className="gobo-kicker-type" style={{ color: 'var(--gobo-ink)' }}>
                {item.tag}
              </span>
              <h3 className="gobo-item-h3" style={{ margin: 0 }}>
                {item.title}
              </h3>
            </div>
            <p className="gobo-body-p" style={{ margin: 0, color: 'var(--gobo-muted)' }}>
              {item.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  )

  const panels = [
    renderEducationContent(),
    renderProjectsContent(),
    renderSkillsContent(),
    renderCertificationsContent(),
    renderAchievementsContent(),
  ]

  return (
    <div id="insights" style={{ position: 'relative', width: '100%' }}>
      {/* Hidden/Anchor targets on Desktop so hash/button links resolve cleanly */}
      {isDesktopOrTablet && (
        <div
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          <div id="education" style={{ position: 'absolute', top: '0%' }} />
          <div id="projects" style={{ position: 'absolute', top: '22%' }} />
          <div id="skills" style={{ position: 'absolute', top: '44%' }} />
          <div id="certifications" style={{ position: 'absolute', top: '66%' }} />
          <div id="achievements" style={{ position: 'absolute', top: '86%' }} />
        </div>
      )}

      {isDesktopOrTablet ? (
        /* ==============================================================
           DESKTOP / TABLET: PINNED HORIZONTAL SCROLL STAGE WITH CURVED PANELS
           ============================================================== */
        <div
          ref={trackRef}
          style={{
            position: 'relative',
            height: '460vh',
            width: '100%',
          }}
        >
          <div
            style={{
              position: 'sticky',
              top: 0,
              height: '100vh',
              width: '100%',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <GroundBackdrop beam />

            {/* Subtle left/right optical periphery fade matching Gobo */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                zIndex: 4,
                background:
                  'linear-gradient(90deg, rgba(11,10,15,0.72) 0%, transparent 4%, transparent 96%, rgba(11,10,15,0.72) 100%)',
              }}
            />

            {/* Top spacer for fixed Header */}
            <div style={{ height: 96, flex: 'none' }} />

            {/* Horizontal Track */}
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                flex: 1,
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                overflow: 'hidden',
              }}
            >
              <motion.div
                style={{
                  x: trackX,
                  display: 'flex',
                  flexDirection: 'row',
                  width: '100%',
                  height: '100%',
                  alignItems: 'center',
                  willChange: 'transform',
                }}
              >
                {panels.map((content, idx) => (
                  <CurvedHorizontalPanel
                    key={PANEL_META[idx].id}
                    index={idx}
                    total={panels.length}
                    progress={smoothProgress}
                  >
                    {content}
                  </CurvedHorizontalPanel>
                ))}
              </motion.div>
            </div>

            {/* Bottom Horizontal Section Tabs + Gobo Progress Scrubber */}
            <div
              style={{
                position: 'relative',
                zIndex: 5,
                padding: '10px 24px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 24,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
                <span className="gobo-kicker-type" style={{ color: 'var(--gobo-ink)' }}>
                  {PANEL_META[activePanel].number} / 05
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  {PANEL_META.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => scrollToPanelIndex(idx)}
                      className="gobo-kicker-type"
                      style={{
                        background: 'none',
                        border: 0,
                        padding: 0,
                        cursor: 'pointer',
                        color:
                          activePanel === idx ? 'var(--gobo-ink)' : 'var(--gobo-dim)',
                        transition: 'color 0.2s ease',
                      }}
                    >
                      {activePanel === idx ? `[ ${item.label} ]` : item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive Draggable Progress Scrubber */}
              <div
                ref={progressBarRef}
                role="slider"
                tabIndex={0}
                aria-label="Horizontal resume progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round((activePanel / 4) * 100)}
                onPointerDown={(e) => {
                  e.preventDefault()
                  scrubbingRef.current = true
                  try {
                    e.currentTarget.setPointerCapture(e.pointerId)
                  } catch {}
                  scrubToClientX(e.clientX)
                }}
                onPointerMove={(e) => {
                  if (scrubbingRef.current) scrubToClientX(e.clientX)
                }}
                onPointerUp={() => {
                  scrubbingRef.current = false
                }}
                onPointerCancel={() => {
                  scrubbingRef.current = false
                }}
                style={{
                  position: 'relative',
                  width: 220,
                  height: 20,
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'grab',
                  touchAction: 'none',
                  flex: 'none',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: 1,
                    background: 'rgba(255, 255, 255, 0.14)',
                  }}
                />
                <motion.div
                  style={{
                    position: 'absolute',
                    left: tickLeft,
                    top: '50%',
                    width: 2,
                    height: 13,
                    marginTop: -6.5,
                    marginLeft: -1,
                    background: 'var(--gobo-ink)',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ==============================================================
           MOBILE (<810px): NATURAL VERTICAL TOUCH SCROLLING
           ============================================================== */
        <div
          style={{
            position: 'relative',
            width: '100%',
            overflow: 'hidden',
            padding: '72px 16px 0',
            display: 'flex',
            flexDirection: 'column',
            gap: 80,
          }}
        >
          <GroundBackdrop beam={false} />
          <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: 80 }}>
            {panels.map((content, idx) => (
              <div key={PANEL_META[idx].id}>{content}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
