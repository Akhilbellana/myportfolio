import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PORTFOLIO_DATA } from '../data/resume'
import { clearDecode, decodeElementText, GOBO_EASE } from '../utils/decodeText'
import { BracketButton } from './BracketButton'
import { GlassCube } from './GlassCube'
import { PixelLogo } from './PixelLogo'
import { MenuSquaresReveal } from './SplashSquares'

interface DecodableLinkProps {
  label: string
  href: string
  external?: boolean
  className?: string
  onNavigate?: (id: string) => void
  onCloseMenu?: () => void
  delay?: number
  style?: React.CSSProperties
}

const DecodableNavLink: React.FC<DecodableLinkProps> = ({
  label,
  href,
  external,
  className = 'gobo-nav-type',
  onNavigate,
  onCloseMenu,
  delay = 0.35,
  style,
}) => {
  const spanRef = useRef<HTMLSpanElement>(null)

  const handleEnter = () => {
    decodeElementText(spanRef.current, label, 8, 70)
  }
  const handleLeave = () => {
    clearDecode(spanRef.current)
    if (spanRef.current) spanRef.current.textContent = label
  }

  return (
    <motion.a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.9, ease: GOBO_EASE }}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={handleLeave}
      onClick={(e) => {
        if (!external && href.startsWith('#') && onNavigate) {
          e.preventDefault()
          onNavigate(href.slice(1))
        }
        onCloseMenu?.()
      }}
      className={className}
      style={{
        textDecoration: 'none',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'flex-start',
        gap: 3,
        ...style,
      }}
    >
      <span ref={spanRef}>{label}</span>
    </motion.a>
  )
}

interface HeaderProps {
  onNavigateSection: (id: string) => void
}

export const Header: React.FC<HeaderProps> = ({ onNavigateSection }) => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolledPastHero, setScrolledPastHero] = useState(false)
  const [hiddenByScroll, setHiddenByScroll] = useState(false)
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 809.98px)').matches : false
  )

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 809.98px)')
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    setIsMobile(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      const vh = window.innerHeight
      const isMobile = window.innerWidth < 810
      const contactEl = document.getElementById('contact')
      const contactTop = contactEl
        ? contactEl.getBoundingClientRect().top + y
        : Number.MAX_SAFE_INTEGER

      setScrolledPastHero(y > vh * 0.75)

      // Hide header when scrolling down into mobile sections or past the pinned stage into Contact/Footer
      const pastPinnedStage = isMobile ? y > vh * 0.75 : y > contactTop - 160
      if (pastPinnedStage && y > lastY + 4) {
        setHiddenByScroll(true)
      } else if (y < lastY - 4 || !pastPinnedStage) {
        setHiddenByScroll(false)
      }
      lastY = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  const navDelays = [0.35, 0.42, 0.49, 0.56]

  return (
    <>
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 20,
          padding: '16px 24px 12px',
          pointerEvents: 'none',
          transform: hiddenByScroll ? 'translateY(-110%)' : 'translateY(0)',
          opacity: hiddenByScroll ? 0 : 1,
          background: scrolledPastHero
            ? 'linear-gradient(180deg, rgba(11, 10, 15, 0.92) 0%, rgba(11, 10, 15, 0.65) 75%, transparent 100%)'
            : 'transparent',
          transition:
            'transform 0.35s cubic-bezier(0.22, 0.31, 0, 1), opacity 0.25s ease, background 0.3s ease',
        }}
        className="max-[809px]:!px-4 max-[809px]:!pt-[14px]"
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            width: '100%',
            pointerEvents: hiddenByScroll ? 'none' : 'auto',
          }}
          className="max-[809px]:items-center"
        >
          {/* Left: AKHIL. Logo + Tablet Socials */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.9, ease: GOBO_EASE }}
            data-gobo-layer="Logo"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 12,
            }}
            className="min-[810px]:flex-1 flex-none"
          >
            <PixelLogo
              text={PORTFOLIO_DATA.brand}
              href="#top"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            />
            {/* Tablet Socials (810..1359px — stacks below logo so centered socials never collide with longer nav labels) */}
            <div className="hidden min-[810px]:flex min-[1360px]:hidden items-center gap-[10px]">
              <DecodableNavLink
                label="LeetCode"
                href={PORTFOLIO_DATA.profiles.leetcode.url}
                external
                className="gobo-socials-type"
                style={{ color: '#8E8D94' }}
              />
              <span className="gobo-socials-type">/</span>
              <DecodableNavLink
                label="CodeChef"
                href={PORTFOLIO_DATA.profiles.codechef.url}
                external
                className="gobo-socials-type"
                style={{ color: '#8E8D94' }}
              />
              <span className="gobo-socials-type">/</span>
              <DecodableNavLink
                label="Email"
                href={`mailto:${PORTFOLIO_DATA.contact.email}`}
                className="gobo-socials-type"
                style={{ color: '#8E8D94' }}
              />
            </div>
          </motion.div>

          {/* Mid: Desktop Socials + Mobile Inline Cube */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-start',
              paddingTop: 14,
            }}
            className="max-[809px]:!pt-0 max-[809px]:shrink-0"
          >
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.9, ease: GOBO_EASE }}
              className="hidden min-[1360px]:flex items-center gap-[10px]"
            >
              <DecodableNavLink
                label="LeetCode"
                href={PORTFOLIO_DATA.profiles.leetcode.url}
                external
                className="gobo-socials-type"
                style={{ color: '#8E8D94' }}
                delay={0.3}
              />
              <span className="gobo-socials-type">/</span>
              <DecodableNavLink
                label="CodeChef"
                href={PORTFOLIO_DATA.profiles.codechef.url}
                external
                className="gobo-socials-type"
                style={{ color: '#8E8D94' }}
                delay={0.32}
              />
              <span className="gobo-socials-type">/</span>
              <DecodableNavLink
                label="Email"
                href={`mailto:${PORTFOLIO_DATA.contact.email}`}
                className="gobo-socials-type"
                style={{ color: '#8E8D94' }}
                delay={0.34}
              />
            </motion.div>

            {/* Mobile Inline Cube */}
            {isMobile && !menuOpen && (
              <div className="block min-[810px]:hidden">
                <GlassCube placement="Inline" size={46} appearDelay={0.6} motion />
              </div>
            )}
          </div>

          {/* Right: Desktop/Tablet Nav + CTA / Mobile Menu */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: 26,
              paddingTop: 8,
            }}
            className="min-[810px]:flex-1 flex-none max-[1199px]:gap-5 max-[809px]:!pt-0 shrink-0"
          >
            <nav
              aria-label="Primary navigation"
              className="hidden min-[810px]:flex items-center gap-[26px] max-[1199px]:gap-5"
            >
              {PORTFOLIO_DATA.navItems.map((item, idx) => (
                <DecodableNavLink
                  key={item.label}
                  label={item.label}
                  href={item.href}
                  external={item.external}
                  onNavigate={onNavigateSection}
                  delay={navDelays[idx] ?? 0.4}
                />
              ))}
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.63, duration: 0.9, ease: GOBO_EASE }}
              className="hidden min-[810px]:block"
            >
              <BracketButton
                text="Get in touch"
                href="#contact"
                onClick={() => onNavigateSection('contact')}
                btnHeight={36}
                fontSize={13}
                spread={7}
                caret
              />
            </motion.div>

            <div className="block min-[810px]:hidden">
              <BracketButton
                text="Menu"
                btnHeight={44}
                fontSize={13}
                spread={5}
                caret={false}
                onClick={() => setMenuOpen(true)}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer matching Gobo Menu Panel */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="gobo-menu-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25, ease: GOBO_EASE } }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 50,
              background: 'rgba(11, 10, 15, 0.75)',
            }}
          >
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                padding: '14px 16px 20px',
                overflowY: 'auto',
              }}
            >
              <MenuSquaresReveal color="#0B0A0F" columns={8} />

              {/* Menu Bar */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <PixelLogo
                  text={PORTFOLIO_DATA.brand}
                  href="#top"
                  onClick={() => {
                    setMenuOpen(false)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                />
                <GlassCube placement="Inline" size={50} appearDelay={0} motion />
                <BracketButton
                  text="Close"
                  btnHeight={44}
                  fontSize={13}
                  spread={5}
                  caret={false}
                  open
                  decodeIn
                  onClick={() => setMenuOpen(false)}
                />
              </div>

              {/* Menu Body */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0, transition: { delay: 0.25, duration: 0.5, ease: GOBO_EASE } }}
                exit={{ opacity: 0, transition: { duration: 0.2, ease: GOBO_EASE } }}
                style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  flex: 1,
                  paddingTop: 36,
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {PORTFOLIO_DATA.navItems.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      target={item.external ? '_blank' : undefined}
                      rel={item.external ? 'noopener noreferrer' : undefined}
                      onClick={(e) => {
                        if (!item.external && item.href.startsWith('#')) {
                          e.preventDefault()
                          onNavigateSection(item.href.slice(1))
                        }
                        setMenuOpen(false)
                      }}
                      className="gobo-menu-link"
                      style={{
                        textDecoration: 'none',
                        padding: '18px 0',
                        borderTop: '1px solid rgba(255,255,255,0.14)',
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>{item.label}</span>
                      {item.external && (
                        <span className="gobo-kicker-type" style={{ color: '#8E8D94' }}>
                          ↗
                        </span>
                      )}
                    </a>
                  ))}
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.14)' }} />
                </div>

                <div style={{ marginTop: 28 }}>
                  <BracketButton
                    text="Get in touch"
                    href="#contact"
                    onClick={() => {
                      setMenuOpen(false)
                      onNavigateSection('contact')
                    }}
                    btnHeight={44}
                    fontSize={15}
                    spread={7}
                    caret={false}
                    solid
                    fill="#F3F3F1"
                    solidInk="#0B0A0F"
                  />
                </div>

                <div style={{ flex: 1, minHeight: 32 }} />

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    paddingTop: 24,
                  }}
                >
                  <a
                    href={`mailto:${PORTFOLIO_DATA.contact.email}`}
                    className="gobo-kicker-type"
                    style={{ color: '#F3F3F1', textDecoration: 'none' }}
                  >
                    {PORTFOLIO_DATA.contact.email}
                  </a>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <a
                      href={PORTFOLIO_DATA.profiles.leetcode.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gobo-kicker-type"
                      style={{ color: '#F3F3F1', textDecoration: 'none' }}
                    >
                      LeetCode
                    </a>
                    <span className="gobo-kicker-type">/</span>
                    <a
                      href={PORTFOLIO_DATA.profiles.codechef.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gobo-kicker-type"
                      style={{ color: '#F3F3F1', textDecoration: 'none' }}
                    >
                      CodeChef
                    </a>
                  </div>
                  <p className="gobo-kicker-type" style={{ margin: 0 }}>
                    {PORTFOLIO_DATA.location}
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

