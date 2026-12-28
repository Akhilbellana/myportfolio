import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { PORTFOLIO_DATA } from '../data/resume'
import { GOBO_EASE } from '../utils/decodeText'
import { BracketButton } from './BracketButton'

const LiveClock: React.FC = () => {
  const [parts, setParts] = useState<{ h: string; m: string; p: string; off: boolean }>({
    h: '10',
    m: '42',
    p: 'AM',
    off: false,
  })

  useEffect(() => {
    let fmt: Intl.DateTimeFormat
    try {
      fmt = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kolkata',
        hour: 'numeric',
        minute: '2-digit',
      })
    } catch {
      fmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })
    }

    const update = () => {
      const list = fmt.formatToParts(new Date())
      const find = (type: string) => list.find((item) => item.type === type)?.value || ''
      setParts({
        h: find('hour'),
        m: find('minute'),
        p: find('dayPeriod'),
        off: Math.floor(Date.now() / 1000) % 2 === 1,
      })
    }
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <p
      className="gobo-kicker-type"
      style={{ margin: 0, whiteSpace: 'nowrap', color: 'var(--gobo-muted)' }}
    >
      Local time {parts.h}
      <span style={{ opacity: parts.off ? 0.2 : 1 }}>:</span>
      {parts.m} {parts.p} IST
    </p>
  )
}

interface FooterProps {
  onNavigateSection: (id: string) => void
}

export const Footer: React.FC<FooterProps> = ({ onNavigateSection }) => {
  return (
    <footer
      style={{
        padding: '160px 24px 20px',
        background: 'var(--gobo-bg)',
      }}
      className="max-[1199px]:!pt-32 max-[809px]:!pt-28 max-[809px]:!px-4 max-[809px]:!pb-3"
    >
      <div
        style={{
          borderTop: '1px solid var(--gobo-border)',
          paddingTop: 44,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 24,
            width: '100%',
          }}
          className="max-[1199px]:!flex-col max-[1199px]:!gap-16 max-[809px]:!gap-14"
        >
          {/* Footer CTA */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.85, ease: GOBO_EASE }}
            style={{
              flex: '0.85 0 0',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 24,
            }}
            className="max-[1199px]:!flex-none max-[1199px]:w-full"
          >
            <div>
              <h2 className="gobo-cta-h2" style={{ margin: 0 }}>
                {PORTFOLIO_DATA.footerBrand}
              </h2>
              <p
                className="gobo-body-p"
                style={{ margin: '10px 0 0', color: 'var(--gobo-muted)' }}
              >
                {PORTFOLIO_DATA.roleLine}
              </p>
            </div>

            <div style={{ width: 220, height: 42 }}>
              <BracketButton
                text="Contact"
                href="#contact"
                onClick={() => onNavigateSection('contact')}
                btnHeight={42}
                fontSize={15}
                spread={7}
                caret={false}
                solid
                fill="#F3F3F1"
                solidInk="#0B0A0F"
              />
            </div>
          </motion.div>

          {/* Footer Columns */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ delay: 0.08, duration: 0.85, ease: GOBO_EASE }}
            style={{
              flex: '1.15 0 0',
              display: 'grid',
              gridTemplateColumns: 'minmax(225px, 1.75fr) repeat(3, minmax(70px, 1fr))',
              gap: 24,
            }}
            className="max-[1199px]:!flex-none max-[1199px]:w-full max-[809px]:!grid-cols-2 max-[809px]:!gap-x-4 max-[809px]:!gap-y-10"
          >
            {/* Column 1: Contact */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <p className="gobo-kicker-type" style={{ margin: 0 }}>
                Contact
              </p>
              <a
                href={`mailto:${PORTFOLIO_DATA.contact.email}`}
                className="gobo-mono-link"
                style={{ textDecoration: 'none', overflowWrap: 'anywhere' }}
              >
                {PORTFOLIO_DATA.contact.email}
              </a>
              <a
                href={PORTFOLIO_DATA.contact.phoneHref}
                className="gobo-mono-link"
                style={{ textDecoration: 'none' }}
              >
                {PORTFOLIO_DATA.contact.phone}
              </a>
            </div>

            {/* Column 2: Location */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <p className="gobo-kicker-type" style={{ margin: 0 }}>
                Location
              </p>
              <p className="gobo-mono-link" style={{ margin: 0 }}>
                {PORTFOLIO_DATA.location}
              </p>
            </div>

            {/* Column 3: Profiles */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <p className="gobo-kicker-type" style={{ margin: 0 }}>
                Profiles
              </p>
              <a
                href={PORTFOLIO_DATA.profiles.leetcode.url}
                target="_blank"
                rel="noopener noreferrer"
                className="gobo-mono-link"
                style={{ textDecoration: 'none' }}
              >
                LeetCode
              </a>
              <a
                href={PORTFOLIO_DATA.profiles.codechef.url}
                target="_blank"
                rel="noopener noreferrer"
                className="gobo-mono-link"
                style={{ textDecoration: 'none' }}
              >
                CodeChef
              </a>
              <a
                href={PORTFOLIO_DATA.profiles.github.url}
                target="_blank"
                rel="noopener noreferrer"
                className="gobo-mono-link"
                style={{ textDecoration: 'none' }}
              >
                GitHub
              </a>
              <a
                href={PORTFOLIO_DATA.profiles.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                className="gobo-mono-link"
                style={{ textDecoration: 'none' }}
              >
                LinkedIn
              </a>
            </div>

            {/* Column 4: Sections */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <p className="gobo-kicker-type" style={{ margin: 0 }}>
                Navigate
              </p>
              <a
                href="#insights"
                onClick={(e) => {
                  e.preventDefault()
                  onNavigateSection('insights')
                }}
                className="gobo-mono-link"
                style={{ textDecoration: 'none' }}
              >
                Insights
              </a>
              <a
                href="#projects"
                onClick={(e) => {
                  e.preventDefault()
                  onNavigateSection('projects')
                }}
                className="gobo-mono-link"
                style={{ textDecoration: 'none' }}
              >
                Projects
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault()
                  onNavigateSection('contact')
                }}
                className="gobo-mono-link"
                style={{ textDecoration: 'none' }}
              >
                Contact
              </a>
            </div>
          </motion.div>
        </div>

        {/* Footer Bottom Row */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 28,
            paddingTop: 120,
            flexWrap: 'wrap',
          }}
          className="max-[1199px]:!pt-24 max-[809px]:!pt-[72px]"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 28, flexWrap: 'wrap' }}>
            <p className="gobo-kicker-type" style={{ margin: 0 }}>
              Guntur, India
            </p>
            <LiveClock />
          </div>

          <p className="gobo-kicker-type" style={{ margin: 0 }}>
            © 2026 {PORTFOLIO_DATA.fullName}
          </p>
        </div>
      </div>
    </footer>
  )
}

