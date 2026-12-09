import React from 'react'
import { motion } from 'framer-motion'
import { PORTFOLIO_DATA, ProjectEntry } from '../data/resume'
import { GOBO_EASE } from '../utils/decodeText'
import { GlassCube } from './GlassCube'
import { StripProgress, WorkStrip } from './WorkStrip'

interface HeroProps {
  onSelectProject: (project: ProjectEntry) => void
  onNavigateSection: (id: string) => void
}

export const Hero: React.FC<HeroProps> = ({ onSelectProject, onNavigateSection }) => {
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
      {/* WebGL Curved Drifting Project Strip */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
        <WorkStrip
          projects={PORTFOLIO_DATA.projects}
          label="Selected projects"
          openLabel="Open"
          drift={30}
          bendEdges
          motion
          onSelectProject={onSelectProject}
        />
      </div>

      {/* Desktop/Tablet 3D Glass Cube */}
      <div
        className="hidden min-[810px]:block"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 4,
          pointerEvents: 'none',
        }}
      >
        <GlassCube placement="Hero" size={112} appearDelay={1.35} motion />
      </div>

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
        {/* Intro: Kicker + Two-Tone Professional Summary */}
        <div
          data-gobo-layer="Intro"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 12,
            width: '100%',
            maxWidth: 'clamp(420px, 40vw, 560px)',
          }}
          className="max-[1199px]:!max-w-[440px] max-[809px]:!max-w-full max-[809px]:!gap-2.5"
        >
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.9, ease: GOBO_EASE }}
            className="gobo-kicker-type"
            style={{ margin: 0 }}
          >
            {PORTFOLIO_DATA.location}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0.001, y: 40, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: 0.95, duration: 1.1, ease: GOBO_EASE }}
            className="gobo-hero-h1"
            style={{ margin: 0, width: '100%' }}
          >
            <span style={{ color: 'var(--gobo-ink)' }}>
              {PORTFOLIO_DATA.summary.partOne}{' '}
            </span>
            <span style={{ color: 'var(--gobo-dim)' }}>
              {PORTFOLIO_DATA.summary.partTwo}
            </span>
          </motion.h1>
        </div>

        {/* Right Row: Lamp Status + Scroll Indicator */}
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
          width: 180,
          height: 9,
          zIndex: 6,
          pointerEvents: 'none',
        }}
      >
        <StripProgress />
      </motion.div>

      {/* Curved Bottom Boundary Arch leading into Horizontal Resume Stage */}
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
          <path
            d="M0,22 L0,2 Q720,22 1440,2 L1440,22 Z"
            fill="#0b0a0f"
          />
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
