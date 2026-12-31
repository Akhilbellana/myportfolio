import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, MotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import {
  PORTFOLIO_DATA,
  ProjectEntry,
  RESUME_CATEGORY_CARDS,
  ResumeCategoryCard,
  SECTION_BACKGROUND_ASSETS,
  SectionBackgroundConfig,
} from '../data/resume'
import { GOBO_EASE } from '../utils/decodeText'
import { BracketButton } from './BracketButton'
import { GroundBackdrop } from './GroundBackdrop'

const LAST_PANEL_IDX = RESUME_CATEGORY_CARDS.length - 1

interface CurvedHorizontalPanelProps {
  index: number
  total: number
  progress: MotionValue<number>
  background?: SectionBackgroundConfig
  children: React.ReactNode
}

const CurvedHorizontalPanel: React.FC<CurvedHorizontalPanelProps> = ({
  index,
  total,
  progress,
  background,
  children,
}) => {
  const step = 1 / Math.max(1, total - 1)
  const center = index * step
  const leftEdge = center - step
  const rightEdge = center + step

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
          position: 'relative',
          width: '100%',
          height: '100%',
          maxHeight: 'calc(100vh - 164px)',
          overflow: 'hidden',
          background: background
            ? '#0b0a0f'
            : 'linear-gradient(180deg, rgba(20, 19, 26, 0.72) 0%, rgba(11, 10, 15, 0.86) 100%)',
          backdropFilter: background ? undefined : 'blur(8px)',
          rotateY,
          y,
          scale,
          opacity,
          transformStyle: 'preserve-3d',
          willChange: 'transform, opacity',
        }}
      >
        {background && (
          <>
            <img
              src={background.image}
              alt=""
              aria-hidden="true"
              loading={index <= 1 ? 'eager' : 'lazy'}
              decoding="async"
              className="gobo-section-bg-img"
              style={{
                opacity: background.opacity,
                ['--bg-pos-desk' as string]: background.positionDesktop,
                ['--bg-pos-tab' as string]: background.positionTablet,
                ['--bg-pos-mob' as string]: background.positionMobile,
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                background: background.overlay,
              }}
            />
          </>
        )}
        <div
          data-panel-scroll="1"
          style={{
            position: 'relative',
            zIndex: 1,
            width: '100%',
            height: '100%',
            overflowY: 'auto',
            overflowX: 'hidden',
            overscrollBehaviorY: 'auto',
            padding: '24px 30px',
          }}
        >
          {children}
        </div>
      </motion.div>
    </div>
  )
}

/** Shared Gobo Case-Study Header Strip featuring the card's centralized placeholder image */
const CategoryCardThumbHeader: React.FC<{
  card: ResumeCategoryCard
  countLabel: string
  rightSlot?: React.ReactNode
}> = ({ card, countLabel, rightSlot }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 20,
      paddingBottom: 18,
      borderBottom: '1px solid var(--gobo-border)',
      flexWrap: 'wrap',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <div
        style={{
          width: 68,
          height: 68,
          borderRadius: 6,
          overflow: 'hidden',
          border: '1px solid var(--gobo-border)',
          flex: 'none',
          background: '#14131a',
        }}
        className="max-[809px]:!w-14 max-[809px]:!h-14"
      >
        <img
          src={card.image}
          alt={card.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </div>

      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <span className="gobo-kicker-type" style={{ color: 'var(--gobo-ink)' }}>
            {card.number}
          </span>
          <span className="gobo-kicker-type">/</span>
          <span className="gobo-kicker-type">{card.category}</span>
          <span className="gobo-kicker-type">({countLabel})</span>
        </div>
        <h2
          className="gobo-page-h1"
          style={{
            margin: 0,
            fontSize: 'clamp(36px, 4.2vw, 62px)',
          }}
        >
          {card.title}
        </h2>
      </div>
    </div>

    {rightSlot}
  </div>
)

const ProjectDetailDrawer: React.FC<{
  project: ProjectEntry | null
  onClose: () => void
}> = ({ project, onClose }) => {
  const closeBtnWrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!project) return
    const prevFocused = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const focusTimer = window.setTimeout(() => {
      closeBtnWrapRef.current?.querySelector('button')?.focus()
    }, 60)
    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
      prevFocused?.focus?.()
    }
  }, [project, onClose])

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: GOBO_EASE }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-drawer-title"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 55,
            background: 'rgba(11, 10, 15, 0.78)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: GOBO_EASE }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(620px, 100%)',
              height: '100%',
              background:
                'linear-gradient(180deg, rgba(20, 19, 26, 0.98) 0%, rgba(11, 10, 15, 0.99) 100%)',
              borderLeft: '1px solid var(--gobo-border)',
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'auto',
              padding: '24px 30px 36px',
            }}
            className="max-[809px]:!border-l-0 max-[809px]:!px-4 max-[809px]:!pt-5"
          >
            {/* Top Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                paddingBottom: 20,
                borderBottom: '1px solid var(--gobo-border)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="gobo-kicker-type" style={{ color: 'var(--gobo-ink)' }}>
                  PROJECT {project.number}
                </span>
                <span className="gobo-kicker-type">/</span>
                <span className="gobo-kicker-type">{project.category}</span>
              </div>
              <div ref={closeBtnWrapRef}>
                <BracketButton
                  text="Close"
                  btnHeight={34}
                  fontSize={13}
                  spread={5}
                  caret={false}
                  open
                  onClick={onClose}
                />
              </div>
            </div>

            {/* Ambient Tint Header Strip */}
            <div
              aria-hidden="true"
              style={{
                height: 3,
                width: '100%',
                marginTop: 24,
                background: `linear-gradient(90deg, rgba(${project.tintRgb.map((v) => Math.round(v * 255)).join(', ')}, 0.9), transparent)`,
              }}
            />

            {/* Title & Architecture */}
            <div style={{ paddingTop: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <span className="gobo-kicker-type" style={{ color: 'var(--gobo-muted)' }}>
                {project.architectureTag}
                {project.date ? ` · ${project.date}` : ''}
              </span>
              <h3
                id="project-drawer-title"
                className="gobo-card-h3"
                style={{ margin: 0, fontSize: 'clamp(28px, 3vw, 40px)', lineHeight: 1.04 }}
              >
                {project.title}
              </h3>
            </div>

            {/* Metadata Table */}
            <div style={{ paddingTop: 28, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { k: 'CATEGORY', v: project.category },
                ...(project.date ? [{ k: 'TIMELINE', v: project.date }] : []),
                { k: 'ARCHITECTURE', v: project.architectureTag },
                { k: 'TECHNOLOGIES', v: project.technologies.join(' · ') },
              ].map((row) => (
                <div
                  key={row.k}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '130px 1fr',
                    gap: 16,
                    paddingBottom: 12,
                    borderBottom: '1px solid var(--gobo-border)',
                  }}
                >
                  <span className="gobo-kicker-type">{row.k}</span>
                  <span className="gobo-body-p" style={{ fontSize: 14.5 }}>
                    {row.v}
                  </span>
                </div>
              ))}
            </div>

            {/* Implementation Highlights */}
            <div style={{ paddingTop: 28, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <span className="gobo-kicker-type" style={{ color: 'var(--gobo-ink)' }}>
                OVERVIEW &amp; IMPLEMENTATION
              </span>
              <ul
                style={{
                  margin: 0,
                  padding: 0,
                  listStyle: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                {project.bullets.map((bullet, idx) => (
                  <li
                    key={idx}
                    className="gobo-body-p"
                    style={{
                      fontSize: 15.5,
                      lineHeight: 1.55,
                      color: 'var(--gobo-ink)',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 12,
                    }}
                  >
                    <span
                      className="gobo-kicker-type"
                      style={{ color: 'var(--gobo-muted)', marginTop: 4, flex: 'none' }}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Technology Tags */}
            <div style={{ paddingTop: 28, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="gobo-kicker-type"
                  style={{
                    color: 'var(--gobo-ink)',
                    border: '1px solid var(--gobo-border)',
                    padding: '6px 10px',
                    borderRadius: 4,
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

interface ResumeSectionsProps {
  expandedProjectNumber: string | null
  onToggleProject: (num: string | null) => void
  onJumpToPanelRef?: React.MutableRefObject<((panelIndex: number, instant?: boolean) => void) | null>
  trackRefExternal?: React.RefObject<HTMLDivElement | null>
}

export const ResumeSections: React.FC<ResumeSectionsProps> = ({
  expandedProjectNumber,
  onToggleProject,
  onJumpToPanelRef,
  trackRefExternal,
}) => {
  const [projectView, setProjectView] = useState<'grid' | 'list'>('grid')
  const [activeSkillIdx, setActiveSkillIdx] = useState<number>(0)
  const [activePanel, setActivePanel] = useState<number>(0)
  const [isDesktopOrTablet, setIsDesktopOrTablet] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 810 : true
  )

  const internalTrackRef = useRef<HTMLDivElement>(null)
  const trackRef = trackRefExternal ?? internalTrackRef
  const stickyStageRef = useRef<HTMLDivElement>(null)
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

  // 8 panels -> 0% .. -700% with linear continuous tracking so small swipes move immediately
  const trackX = useTransform(smoothProgress, [0, 1], ['0%', '-700%'])
  const tickLeft = useTransform(smoothProgress, [0, 1], ['0%', '100%'])

  useEffect(() => {
    return scrollYProgress.on('change', (v) => {
      const idx = Math.min(LAST_PANEL_IDX, Math.max(0, Math.round(v * LAST_PANEL_IDX)))
      setActivePanel(idx)
    })
  }, [scrollYProgress])

  const scrollToPanelIndex = (idx: number, instant = false) => {
    const el = trackRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const startY = window.scrollY + rect.top
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight)
    const targetY = startY + (idx / LAST_PANEL_IDX) * scrollable
    window.scrollTo({ top: targetY, behavior: (instant ? 'instant' : 'smooth') as ScrollBehavior })
  }

  useEffect(() => {
    if (onJumpToPanelRef) {
      onJumpToPanelRef.current = (idx: number, instant = false) => {
        if (window.innerWidth >= 810) {
          scrollToPanelIndex(idx, instant)
        } else {
          const targetId = RESUME_CATEGORY_CARDS[idx]?.id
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
    window.scrollTo({ top: startY + norm * scrollable, behavior: 'instant' as ScrollBehavior })
  }

  // Bridge horizontal wheel/trackpad swipes (deltaX), Shift+wheel, and vertical wheel
  // across the sticky horizontal stage without trapping scroll inside cards.
  useEffect(() => {
    if (!isDesktopOrTablet) return
    const stageEl = stickyStageRef.current
    const trackEl = trackRef.current
    if (!stageEl || !trackEl) return

    const onWheel = (e: WheelEvent) => {
      const rect = trackEl.getBoundingClientRect()
      const scrollable = Math.max(1, trackEl.offsetHeight - window.innerHeight)
      const startY = window.scrollY + rect.top
      const endY = startY + scrollable
      const currentY = window.scrollY

      // Normalize wheel delta modes (pixel=0, line=1, page=2)
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight * 0.85 : 1
      const rawX = e.deltaX * unit
      const rawY = e.deltaY * unit

      // Treat horizontal swipes or Shift+Wheel as direct horizontal navigation
      const isHorizontalIntent =
        Math.abs(rawX) > Math.abs(rawY) && Math.abs(rawX) > 0.5
      const isShiftWheel = e.shiftKey && Math.abs(rawY) > 0.5
      const delta = isHorizontalIntent ? rawX : isShiftWheel ? rawY : rawY

      if (Math.abs(delta) < 0.5) return

      // Allow inner vertical scrolling inside a panel only for vertical wheel when content overflows
      if (!isHorizontalIntent && !isShiftWheel) {
        const target = e.target as HTMLElement | null
        const scrollableInner = target?.closest<HTMLElement>('[data-panel-scroll="1"]')
        if (scrollableInner && scrollableInner.scrollHeight > scrollableInner.clientHeight + 2) {
          const canScrollDown =
            scrollableInner.scrollTop + scrollableInner.clientHeight <
            scrollableInner.scrollHeight - 2
          const canScrollUp = scrollableInner.scrollTop > 2
          if ((delta > 0 && canScrollDown) || (delta < 0 && canScrollUp)) {
            return
          }
        }
      }

      // Let user scroll cleanly out of the stage into Hero (above) or Contact (below)
      const inStage = rect.top <= 60 && rect.bottom >= window.innerHeight - 60
      if (!inStage) return

      const atStart = currentY <= startY + 1
      const atEnd = currentY >= endY - 1
      if ((delta < 0 && atStart) || (delta > 0 && atEnd)) {
        if (isHorizontalIntent || isShiftWheel) e.preventDefault()
        return
      }

      e.preventDefault()
      const nextY = Math.max(startY, Math.min(endY, currentY + delta))
      window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior })
    }

    stageEl.addEventListener('wheel', onWheel, { passive: false })

    // Also support smooth click-and-drag left/right directly on the horizontal stage
    let dragging = false
    let dragStartX = 0
    let dragStartY = 0
    let dragMoved = false

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 || e.pointerType === 'touch') return
      const target = e.target as HTMLElement | null
      if (target?.closest('button, a, input, textarea, select, [role="slider"]')) return
      dragging = true
      dragMoved = false
      dragStartX = e.clientX
      dragStartY = window.scrollY
      stageEl.style.cursor = 'grabbing'
      stageEl.style.userSelect = 'none'
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return
      const dx = e.clientX - dragStartX
      if (Math.abs(dx) > 4) dragMoved = true
      if (!dragMoved) return
      const rect = trackEl.getBoundingClientRect()
      const scrollable = Math.max(1, trackEl.offsetHeight - window.innerHeight)
      const startY = window.scrollY + rect.top
      const endY = startY + scrollable
      const nextY = Math.max(startY, Math.min(endY, dragStartY - dx * 2.2))
      window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior })
    }

    const endDrag = () => {
      if (!dragging) return
      dragging = false
      stageEl.style.cursor = ''
      stageEl.style.userSelect = ''
    }

    stageEl.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', endDrag)
    window.addEventListener('pointercancel', endDrag)

    return () => {
      stageEl.removeEventListener('wheel', onWheel)
      stageEl.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', endDrag)
      window.removeEventListener('pointercancel', endDrag)
      stageEl.style.cursor = ''
      stageEl.style.userSelect = ''
    }
  }, [isDesktopOrTablet, trackRef])

  /* 01: ABOUT ME (Gobo Case-Study Metadata Layout matching Image 3) */
  const renderAboutMe = () => {
    const card = RESUME_CATEGORY_CARDS[0]
    const metadata = [
      { k: 'NAME', v: PORTFOLIO_DATA.fullName },
      { k: 'ROLE', v: 'Computer Science Undergraduate' },
      { k: 'LOCATION', v: PORTFOLIO_DATA.location },
      { k: 'CORE LANGUAGES', v: 'C · Java · Python · JavaScript' },
      { k: 'STACK', v: 'React · Spring Boot · Node.js' },
      { k: 'STATUS', v: PORTFOLIO_DATA.heroStatus },
    ]
    return (
      <section id={isDesktopOrTablet ? undefined : card.id} style={{ width: '100%' }}>
        <CategoryCardThumbHeader card={card} countLabel="01" />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1.35fr',
            gap: '32px 48px',
            paddingTop: 36,
            alignItems: 'start',
          }}
          className="max-[809px]:!grid-cols-1 max-[809px]:!gap-8"
        >
          {/* Left Gobo Case Metadata Table (Image 3 style) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {metadata.map((row) => (
              <div
                key={row.k}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '140px 1fr',
                  gap: 16,
                  paddingBottom: 12,
                  borderBottom: '1px solid var(--gobo-border)',
                }}
              >
                <span className="gobo-kicker-type">{row.k}</span>
                <span className="gobo-body-p" style={{ fontSize: 15 }}>
                  {row.v}
                </span>
              </div>
            ))}
          </div>

          {/* Right Two-Tone Editorial Summary (Image 3 style) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <p className="gobo-lead-p" style={{ margin: 0, color: 'var(--gobo-ink)' }}>
              {PORTFOLIO_DATA.summary.partOne}
            </p>
            <p className="gobo-lead-p" style={{ margin: 0, color: 'var(--gobo-dim)' }}>
              {PORTFOLIO_DATA.summary.partTwo}
            </p>
          </div>
        </div>
      </section>
    )
  }

  /* 02: EDUCATION */
  const renderEducation = () => {
    const card = RESUME_CATEGORY_CARDS[1]
    return (
      <section id={isDesktopOrTablet ? undefined : card.id} style={{ width: '100%' }}>
        <CategoryCardThumbHeader
          card={card}
          countLabel={String(PORTFOLIO_DATA.education.length).padStart(2, '0')}
        />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(50px, 1fr))',
            gap: '40px 32px',
            paddingTop: 36,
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
                paddingTop: isDesktopOrTablet && idx === 1 ? 40 : 20,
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
  }

  /* 03: PROJECTS */
  const renderProjects = () => {
    const card = RESUME_CATEGORY_CARDS[2]
    return (
      <section id={isDesktopOrTablet ? undefined : card.id} style={{ width: '100%' }}>
        <CategoryCardThumbHeader
          card={card}
          countLabel={String(PORTFOLIO_DATA.projects.length).padStart(2, '0')}
          rightSlot={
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
          }
        />

        {projectView === 'grid' ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(50px, 1fr))',
              gap: '24px 22px',
              paddingTop: 24,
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
                    paddingTop: 14,
                    borderTop: '1px solid var(--gobo-border)',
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
                      {proj.number} · {proj.architectureTag}
                    </span>
                    <span className="gobo-kicker-type">{proj.date ?? proj.category}</span>
                  </div>

                  <h3 className="gobo-item-h3" style={{ margin: 0, fontSize: 22 }}>
                    <button
                      type="button"
                      onClick={() => onToggleProject(proj.number)}
                      style={{
                        background: 'none',
                        border: 0,
                        padding: 0,
                        color: 'inherit',
                        font: 'inherit',
                        letterSpacing: 'inherit',
                        lineHeight: 'inherit',
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                    >
                      {proj.title}
                    </button>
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
                      gap: 6,
                    }}
                  >
                    {proj.bullets.map((bullet, bIdx) => (
                      <li
                        key={bIdx}
                        className="gobo-body-p"
                        style={{
                          fontSize: 14.5,
                          lineHeight: '1.46em',
                          color: 'var(--gobo-muted)',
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
                            background: 'var(--gobo-muted)',
                            marginTop: 8,
                            flex: 'none',
                          }}
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => onToggleProject(proj.number)}
                    aria-haspopup="dialog"
                    aria-expanded={isOpen}
                    className="gobo-kicker-type hover:!text-[#F3F3F1]"
                    style={{
                      alignSelf: 'flex-start',
                      background: 'none',
                      border: 0,
                      padding: '4px 0',
                      color: 'var(--gobo-ink)',
                      cursor: 'pointer',
                      transition: 'color 0.2s ease',
                    }}
                  >
                    [ Open details ]
                  </button>
                </article>
              )
            })}
          </div>
        ) : (
          <div style={{ paddingTop: 14 }}>
            {PORTFOLIO_DATA.projects.map((proj) => {
              const isOpen = expandedProjectNumber === proj.number
              return (
                <div
                  key={proj.number}
                  id={`project-${proj.number}`}
                  style={{
                    borderBottom: '1px solid var(--gobo-border)',
                    padding: '18px 0',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onToggleProject(proj.number)}
                    aria-haspopup="dialog"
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
                    <span className="gobo-kicker-type">{proj.date ?? proj.category}</span>
                    <span className="gobo-kicker-type" style={{ color: 'var(--gobo-ink)' }}>
                      [ Open ]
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
                </div>
              )
            })}
          </div>
        )}
      </section>
    )
  }

  /* 04: TECHNICAL SKILLS */
  const renderSkills = () => {
    const card = RESUME_CATEGORY_CARDS[3]
    return (
      <section id={isDesktopOrTablet ? undefined : card.id} style={{ width: '100%' }}>
        <CategoryCardThumbHeader
          card={card}
          countLabel={String(PORTFOLIO_DATA.skills.length).padStart(2, '0')}
        />

        <div
          className="gobo-skill-list"
          data-has-active="1"
          style={{
            display: 'flex',
            flexDirection: 'column',
            paddingTop: 18,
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
                  padding: '16px 0',
                  borderBottom: '1px solid var(--gobo-border)',
                  outline: 'none',
                }}
              >
                <h3
                  className="gobo-card-h3 gobo-skill-name"
                  style={{ margin: 0, flex: '0 0 auto', fontSize: 32 }}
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
  }

  /* 05: COURSEWORK */
  const renderCoursework = () => {
    const card = RESUME_CATEGORY_CARDS[4]
    return (
      <section id={isDesktopOrTablet ? undefined : card.id} style={{ width: '100%' }}>
        <CategoryCardThumbHeader
          card={card}
          countLabel={String(PORTFOLIO_DATA.coursework.length).padStart(2, '0')}
        />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(50px, 1fr))',
            gap: '18px 28px',
            paddingTop: 32,
          }}
          className="max-[809px]:!grid-cols-1"
        >
          {PORTFOLIO_DATA.coursework.map((course, idx) => (
            <div
              key={course}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 14,
                padding: '22px 0',
                borderBottom: '1px solid var(--gobo-border)',
              }}
            >
              <span className="gobo-kicker-type" style={{ marginTop: 4 }}>
                {String(idx + 1).padStart(2, '0')}
              </span>
              <p className="gobo-lead-p" style={{ margin: 0 }}>
                {course}
              </p>
            </div>
          ))}
        </div>
      </section>
    )
  }

  /* 06: CERTIFICATIONS */
  const renderCertifications = () => {
    const card = RESUME_CATEGORY_CARDS[5]
    return (
      <section id={isDesktopOrTablet ? undefined : card.id} style={{ width: '100%' }}>
        <CategoryCardThumbHeader
          card={card}
          countLabel={String(PORTFOLIO_DATA.certifications.length).padStart(2, '0')}
        />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(50px, 1fr))',
            gap: '22px 24px',
            paddingTop: 36,
          }}
          className="max-[809px]:!grid-cols-1 max-[809px]:!gap-4"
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
  }

  /* 07: LEADERSHIP & ACHIEVEMENTS */
  const renderAchievements = () => {
    const card = RESUME_CATEGORY_CARDS[6]
    return (
      <section id={isDesktopOrTablet ? undefined : card.id} style={{ width: '100%' }}>
        <CategoryCardThumbHeader
          card={card}
          countLabel={String(PORTFOLIO_DATA.achievements.length).padStart(2, '0')}
        />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(50px, 1fr))',
            gap: '48px 32px',
            paddingTop: 36,
          }}
          className="max-[809px]:!grid-cols-1 max-[809px]:!gap-8"
        >
          {PORTFOLIO_DATA.achievements.map((item, idx) => (
            <article
              key={item.title}
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 18,
                paddingTop: isDesktopOrTablet && idx === 1 ? 36 : 20,
                borderTop: '1px solid var(--gobo-border)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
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
  }

  /* 08: CODING PROFILES */
  const renderCodingProfiles = () => {
    const card = RESUME_CATEGORY_CARDS[7]
    const profileList = [
      {
        name: PORTFOLIO_DATA.profiles.leetcode.label,
        handle: PORTFOLIO_DATA.profiles.leetcode.handle,
        url: PORTFOLIO_DATA.profiles.leetcode.url,
        detail: 'Algorithmic problem solving, data structures, and coding practice.',
      },
      {
        name: PORTFOLIO_DATA.profiles.codechef.label,
        handle: PORTFOLIO_DATA.profiles.codechef.handle,
        url: PORTFOLIO_DATA.profiles.codechef.url,
        detail: 'Competitive programming contests and algorithmic challenges.',
      },
    ]
    return (
      <section id={isDesktopOrTablet ? undefined : card.id} style={{ width: '100%' }}>
        <CategoryCardThumbHeader card={card} countLabel="02" />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(50px, 1fr))',
            gap: '32px',
            paddingTop: 36,
          }}
          className="max-[809px]:!grid-cols-1"
        >
          {profileList.map((prof) => (
            <div
              key={prof.name}
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 20,
                paddingTop: 22,
                borderTop: '1px solid var(--gobo-border)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span className="gobo-kicker-type">HANDLE · {prof.handle}</span>
                <h3 className="gobo-card-h3" style={{ margin: 0 }}>
                  {prof.name}
                </h3>
                <p className="gobo-body-p" style={{ margin: 0, color: 'var(--gobo-muted)' }}>
                  {prof.detail}
                </p>
              </div>
              <div style={{ alignSelf: 'flex-start' }}>
                <BracketButton
                  text={`Open ${prof.name}`}
                  href={prof.url}
                  newTab
                  btnHeight={38}
                  fontSize={13}
                  spread={7}
                  caret={false}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    )
  }

  const panels = [
    renderAboutMe(),
    renderEducation(),
    renderProjects(),
    renderSkills(),
    renderCoursework(),
    renderCertifications(),
    renderAchievements(),
    renderCodingProfiles(),
  ]

  const activeProject =
    expandedProjectNumber !== null
      ? PORTFOLIO_DATA.projects.find((p) => p.number === expandedProjectNumber) ?? null
      : null

  return (
    <div id="insights" style={{ position: 'relative', width: '100%' }}>
      {isDesktopOrTablet && (
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {RESUME_CATEGORY_CARDS.map((card, i) => (
            <div
              key={card.id}
              id={card.id}
              style={{ position: 'absolute', top: `${Math.round((i / LAST_PANEL_IDX) * 90)}%` }}
            />
          ))}
        </div>
      )}

      {isDesktopOrTablet ? (
        <div
          ref={trackRef}
          style={{
            position: 'relative',
            height: '680vh',
            width: '100%',
          }}
        >
          <div
            ref={stickyStageRef}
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

            <div style={{ height: 96, flex: 'none' }} />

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
                    key={RESUME_CATEGORY_CARDS[idx].id}
                    index={idx}
                    total={panels.length}
                    progress={smoothProgress}
                    background={SECTION_BACKGROUND_ASSETS[RESUME_CATEGORY_CARDS[idx].id]}
                  >
                    {content}
                  </CurvedHorizontalPanel>
                ))}
              </motion.div>
            </div>

            <div
              style={{
                position: 'relative',
                zIndex: 5,
                padding: '10px 24px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 18,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <button
                    type="button"
                    aria-label="Previous section"
                    disabled={activePanel === 0}
                    onClick={() => scrollToPanelIndex(Math.max(0, activePanel - 1))}
                    className="gobo-kicker-type"
                    style={{
                      background: 'none',
                      border: '1px solid var(--gobo-border)',
                      borderRadius: 3,
                      padding: '2px 6px',
                      cursor: activePanel === 0 ? 'default' : 'pointer',
                      color: activePanel === 0 ? 'var(--gobo-dim)' : 'var(--gobo-ink)',
                      opacity: activePanel === 0 ? 0.45 : 1,
                    }}
                  >
                    ←
                  </button>
                  <span className="gobo-kicker-type" style={{ color: 'var(--gobo-ink)' }}>
                    {RESUME_CATEGORY_CARDS[activePanel].number} / 08
                  </span>
                  <button
                    type="button"
                    aria-label="Next section"
                    disabled={activePanel === LAST_PANEL_IDX}
                    onClick={() => scrollToPanelIndex(Math.min(LAST_PANEL_IDX, activePanel + 1))}
                    className="gobo-kicker-type"
                    style={{
                      background: 'none',
                      border: '1px solid var(--gobo-border)',
                      borderRadius: 3,
                      padding: '2px 6px',
                      cursor: activePanel === LAST_PANEL_IDX ? 'default' : 'pointer',
                      color: activePanel === LAST_PANEL_IDX ? 'var(--gobo-dim)' : 'var(--gobo-ink)',
                      opacity: activePanel === LAST_PANEL_IDX ? 0.45 : 1,
                    }}
                  >
                    →
                  </button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  {RESUME_CATEGORY_CARDS.map((item, idx) => (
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
                        color: activePanel === idx ? 'var(--gobo-ink)' : 'var(--gobo-dim)',
                        transition: 'color 0.2s ease',
                      }}
                    >
                      {activePanel === idx ? `[ ${item.title} ]` : item.title}
                    </button>
                  ))}
                </div>
              </div>

              <div
                ref={progressBarRef}
                role="slider"
                tabIndex={0}
                aria-label="Horizontal resume progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round((activePanel / LAST_PANEL_IDX) * 100)}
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
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    e.preventDefault()
                    scrollToPanelIndex(Math.min(LAST_PANEL_IDX, activePanel + 1))
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault()
                    scrollToPanelIndex(Math.max(0, activePanel - 1))
                  } else if (e.key === 'Home') {
                    e.preventDefault()
                    scrollToPanelIndex(0)
                  } else if (e.key === 'End') {
                    e.preventDefault()
                    scrollToPanelIndex(LAST_PANEL_IDX)
                  }
                }}
                style={{
                  position: 'relative',
                  width: 180,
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
          <div
            style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: 56 }}
          >
            {panels.map((content, idx) => {
              const cardId = RESUME_CATEGORY_CARDS[idx].id
              const bg = SECTION_BACKGROUND_ASSETS[cardId]
              if (!bg) {
                return (
                  <div key={cardId} style={{ padding: '12px 0' }}>
                    {content}
                  </div>
                )
              }
              return (
                <div
                  key={cardId}
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    borderRadius: 12,
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    background: '#0b0a0f',
                  }}
                >
                  <img
                    src={bg.image}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    className="gobo-section-bg-img"
                    style={{
                      opacity: bg.opacity,
                      ['--bg-pos-desk' as string]: bg.positionDesktop,
                      ['--bg-pos-tab' as string]: bg.positionTablet,
                      ['--bg-pos-mob' as string]: bg.positionMobile,
                    }}
                  />
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      pointerEvents: 'none',
                      background: bg.overlay,
                    }}
                  />
                  <div style={{ position: 'relative', zIndex: 1, padding: '22px 16px 26px' }}>
                    {content}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <ProjectDetailDrawer project={activeProject} onClose={() => onToggleProject(null)} />
    </div>
  )
}
