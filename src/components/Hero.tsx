import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  PORTFOLIO_DATA,
  RESUME_CATEGORY_CARDS,
  ResumeCategoryCard,
  SECTION_BACKGROUND_ASSETS,
} from '../data/resume'
import { GOBO_EASE } from '../utils/decodeText'
import { GlassCube } from './GlassCube'
import { StripProgress, WorkStrip } from './WorkStrip'
import { HeroSuperSonic } from '../sprites'

const HERO_OPENING = {
  identity: 'Computer Science Undergraduate | Software Developer',
  location: 'Guntur, Andhra Pradesh, India',
  headlineLineOne: 'Building software that',
  headlineLineTwo: 'solves real problems.',
  description:
    'Computer Science undergraduate with a strong foundation in software development and problem-solving. I build web applications using Java, Spring Boot and React, with an interest in scalable and reliable software systems.',
} as const

interface HeroProps {
  onSelectCard: (card: ResumeCategoryCard) => void
  onNavigateSection: (id: string) => void
}

export const Hero: React.FC<HeroProps> = ({ onSelectCard, onNavigateSection }) => {
  const heroBg = SECTION_BACKGROUND_ASSETS.hero
  const [isDesktopOrTablet, setIsDesktopOrTablet] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 810px)').matches : true
  )

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 810px)')
    const onChange = (e: MediaQueryListEvent) => setIsDesktopOrTablet(e.matches)
    setIsDesktopOrTablet(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return (
    <section
      id="top"
      style={{
        position: 'relative',
        width: '100%',
        height: '100vh',
        minHeight: 640,
        backgroundColor: 'var(--gobo-bg)',
        overflow: 'hidden',
      }}
      className="max-[809px]:!min-h-0 max-[809px]:!h-[100svh]"
    >
      {/* Dedicated Hero Background Artwork Layer (centralized in SECTION_BACKGROUND_ASSETS) */}
      {heroBg && (
        <>
          <div
            aria-hidden="true"
            className="gobo-hero-bg-image"
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 0,
              pointerEvents: 'none',
              backgroundImage: `url(${heroBg.image})`,
              backgroundSize: 'cover',
              backgroundRepeat: 'no-repeat',
              opacity: heroBg.opacity,
              ['--bg-pos-desk' as string]: heroBg.positionDesktop,
              ['--bg-pos-tab' as string]: heroBg.positionTablet,
              ['--bg-pos-mob' as string]: heroBg.positionMobile,
            }}
          />

          {/* Subtle Readability Scrim (keeps artwork vivid while preserving Gobo contrast) */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 0,
              pointerEvents: 'none',
              background: heroBg.overlay,
            }}
          />
        </>
      )}

      {/* WebGL Curved Drifting Resume Category Strip */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
        <WorkStrip
          cards={RESUME_CATEGORY_CARDS}
          label=""
          openLabel="Open"
          drift={30}
          bendEdges
          motion
          transparentBg
          onSelectCard={onSelectCard}
        />
      </div>

      {/* Super Sonic cruising along the top edge of the Hero curved card strip */}
      <HeroSuperSonic />

      {/* Desktop/Tablet 3D Glass Cube */}
      {isDesktopOrTablet && (
        <div
          className="hidden min-[810px]:block"
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 4,
            pointerEvents: 'none',
          }}
        >
          <GlassCube placement="Hero" size={96} appearDelay={1.35} motion />
        </div>
      )}

      {/* Hero Bottom Editorial Statement + Booking Lamp */}
      <div
        style={{
          position: 'absolute',
          bottom: 20,
          left: 24,
          right: 24,
          zIndex: 5,
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 25,
          pointerEvents: 'none',
        }}
        className="max-[809px]:!flex-col max-[809px]:!items-start max-[809px]:!left-4 max-[809px]:!right-4 max-[809px]:!gap-4"
      >
        {/* Intro: Identity/Location Kicker + Dominant Two-Tone Gobo H1 + Concise Supporting Description */}
        <div
          data-gobo-layer="Intro"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 10,
            width: '100%',
            maxWidth: 'clamp(460px, 39vw, 560px)',
          }}
          className="max-[1199px]:!max-w-[400px] max-[809px]:!max-w-full max-[809px]:!gap-2"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.9, ease: GOBO_EASE }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 3,
            }}
          >
            <span className="gobo-kicker-type" style={{ color: 'var(--gobo-muted)' }}>
              {HERO_OPENING.identity}
            </span>
            <span className="gobo-kicker-type" style={{ color: 'var(--gobo-dim)' }}>
              {HERO_OPENING.location}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0.001, y: 40, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: 0.95, duration: 1.1, ease: GOBO_EASE }}
            className="gobo-hero-h1"
            style={{ margin: 0, width: '100%' }}
          >
            <span style={{ color: 'var(--gobo-ink)', display: 'block' }}>
              {HERO_OPENING.headlineLineOne}
            </span>
            <span style={{ color: 'var(--gobo-dim)', display: 'block' }}>
              {HERO_OPENING.headlineLineTwo}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.18, duration: 0.9, ease: GOBO_EASE }}
            className="gobo-hero-sub"
            style={{ margin: 0, maxWidth: 500 }}
          >
            {HERO_OPENING.description}
          </motion.p>
        </div>

        {/* Right Row: Lamp Status */}
        <div
          className="hidden min-[810px]:flex flex-col items-end gap-1 pb-1"
          style={{ flex: 'none', pointerEvents: 'auto' }}
        >
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.68, duration: 0.9, ease: GOBO_EASE }}
            onClick={() => onNavigateSection('insights')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'none',
              border: 0,
              padding: 0,
              cursor: 'pointer',
            }}
          >
            <span
              data-gobo-anim=""
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: 'var(--gobo-accent)',
                boxShadow: '0 0 10px #6fb7ff',
                animation: 'goboLampPulse 2.4s ease-in-out infinite',
                flex: 'none',
              }}
            />
            <span className="gobo-kicker-type" style={{ color: 'var(--gobo-ink)' }}>
              {PORTFOLIO_DATA.heroStatus}
            </span>
          </motion.button>
        </div>
      </div>

      {/* Bottom Centered Progress Scrubber */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.62, duration: 0.9, ease: GOBO_EASE }}
        className="hidden min-[810px]:flex"
        style={{
          position: 'absolute',
          bottom: 22,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 120,
          height: 9,
          zIndex: 6,
          pointerEvents: 'none',
        }}
      >
        <StripProgress />
      </motion.div>

      {/* Curved Bottom Boundary Arch */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: -1,
          height: 22,
          zIndex: 6,
          pointerEvents: 'none',
        }}
      >
        <svg
          viewBox="0 0 1440 22"
          preserveAspectRatio="none"
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <path d="M0,22 L0,2 Q720,22 1440,2 L1440,22 Z" fill="#0b0a0f" />
          <path
            d="M0,2 Q720,22 1440,2"
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1"
          />
        </svg>
      </div>
    </section>
  )
}
