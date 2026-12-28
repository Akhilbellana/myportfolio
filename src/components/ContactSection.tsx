import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail } from 'lucide-react'
import { PORTFOLIO_DATA } from '../data/resume'
import { GOBO_EASE } from '../utils/decodeText'

const OrbitEmailBadge: React.FC<{ email: string }> = ({ email }) => {
  const [hovered, setHovered] = useState(false)
  const label = 'MESSAGE VIA EMAIL · '
  const chars = [...label.repeat(2)]
  const stepAngle = 360 / chars.length

  return (
    <a
      href={`mailto:${email}`}
      aria-label={`Email ${email}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
        width: 196,
        height: 196,
        color: hovered ? '#2AD6C1' : '#F3F3F1',
        textDecoration: 'none',
        cursor: 'pointer',
        transition: 'color 0.2s ease',
        flex: 'none',
      }}
    >
      <svg
        data-gobo-spin=""
        viewBox="0 0 200 200"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          overflow: 'visible',
          animation: 'goboSpin 22s linear infinite',
        }}
      >
        {chars.map((ch, idx) => (
          <text
            key={idx}
            x="100"
            y="20"
            textAnchor="middle"
            transform={`rotate(${(idx * stepAngle).toFixed(2)} 100 100)`}
            style={{
              font: `500 13px 'Geist Mono', monospace`,
              fill: 'currentColor',
            }}
          >
            {ch}
          </text>
        ))}
      </svg>
      <Mail size={44} strokeWidth={1.5} />
    </a>
  )
}

export const ContactSection: React.FC = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return

    const nextErr: typeof errors = {}
    if (!name.trim()) nextErr.name = 'Required'
    if (!email.trim()) {
      nextErr.email = 'Required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErr.email = 'Enter a valid email'
    }
    if (!message.trim()) nextErr.message = 'Required'

    setErrors(nextErr)
    if (Object.keys(nextErr).length > 0) return

    setStatus('sending')
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name.trim()}`)
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`
    )

    window.setTimeout(() => {
      setStatus('sent')
      window.location.href = `mailto:${PORTFOLIO_DATA.contact.email}?subject=${subject}&body=${body}`
      setName('')
      setEmail('')
      setMessage('')
      window.setTimeout(() => setStatus('idle'), 5000)
    }, 450)
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--gobo-border)',
    borderRadius: 0,
    color: 'var(--gobo-ink)',
    fontFamily: 'var(--font-geist)',
    fontSize: 16,
    padding: '17px 18px',
    outline: 'none',
    transition: 'border-color 0.2s ease',
  }

  return (
    <section
      id="contact"
      style={{
        position: 'relative',
        padding: '120px 24px 24px',
        background: 'var(--gobo-bg)',
      }}
      className="max-[1199px]:!pt-24 max-[809px]:!pt-24 max-[809px]:!px-4"
    >
      {/* Curved top boundary arch matching Gobo section transitions */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: -21,
          height: 22,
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

      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 48,
          paddingTop: 48,
        }}
        className="max-[1199px]:gap-8 max-[809px]:!flex-col max-[809px]:!gap-11 max-[809px]:!pt-4"
      >
        {/* Left Column: Intro + Two-Tone H1 + Contact Foot (Orbit + Addresses) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.85, ease: GOBO_EASE }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 88,
            flex: '7 0 0',
          }}
          className="max-[809px]:!flex-none max-[809px]:w-full max-[809px]:!gap-11"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <p className="gobo-kicker-type" style={{ margin: 0 }}>
              {PORTFOLIO_DATA.contact.name} · {PORTFOLIO_DATA.contact.location}
            </p>
            <h2 className="gobo-contact-h1" style={{ margin: 0 }}>
              <span style={{ color: 'var(--gobo-ink)' }}>Tell me what </span>
              <span style={{ color: 'var(--gobo-dim)' }}>you’re building.</span>
            </h2>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 28,
              flexWrap: 'wrap',
            }}
            className="max-[809px]:!flex-col max-[809px]:!items-center"
          >
            <OrbitEmailBadge email={PORTFOLIO_DATA.contact.email} />

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: 10,
                paddingBottom: 4,
              }}
              className="max-[809px]:!items-center max-[809px]:w-full"
            >
              <p className="gobo-kicker-type" style={{ margin: 0 }}>
                {PORTFOLIO_DATA.contact.name}
              </p>
              <a
                href={`mailto:${PORTFOLIO_DATA.contact.email}`}
                className="gobo-contact-addr"
                style={{ textDecoration: 'none' }}
              >
                {PORTFOLIO_DATA.contact.email}
              </a>
              <a
                href={PORTFOLIO_DATA.contact.phoneHref}
                className="gobo-contact-addr"
                style={{ textDecoration: 'none' }}
              >
                {PORTFOLIO_DATA.contact.phone}
              </a>
              <p className="gobo-kicker-type" style={{ margin: '4px 0 0' }}>
                {PORTFOLIO_DATA.contact.location}
              </p>

              {/* Real LinkedIn & GitHub Links */}
              {(PORTFOLIO_DATA.profiles.linkedin.url || PORTFOLIO_DATA.profiles.github.url) && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    marginTop: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  {PORTFOLIO_DATA.profiles.linkedin.url && (
                    <a
                      href={PORTFOLIO_DATA.profiles.linkedin.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gobo-kicker-type hover:!border-[#F3F3F1] hover:!text-[#F3F3F1]"
                      style={{
                        textDecoration: 'none',
                        border: '1px solid var(--gobo-border)',
                        color: 'var(--gobo-muted)',
                        padding: '7px 12px',
                        transition: 'color 0.2s ease, border-color 0.2s ease',
                      }}
                    >
                      LinkedIn ↗
                    </a>
                  )}
                  {PORTFOLIO_DATA.profiles.github.url && (
                    <a
                      href={PORTFOLIO_DATA.profiles.github.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gobo-kicker-type hover:!border-[#F3F3F1] hover:!text-[#F3F3F1]"
                      style={{
                        textDecoration: 'none',
                        border: '1px solid var(--gobo-border)',
                        color: 'var(--gobo-muted)',
                        padding: '7px 12px',
                        transition: 'color 0.2s ease, border-color 0.2s ease',
                      }}
                    >
                      GitHub ↗
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Right Column: "Write to me" + Gobo Minimal Form + Send Bracket Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ delay: 0.1, duration: 0.85, ease: GOBO_EASE }}
          style={{
            flex: '5 0 0',
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            width: '100%',
            maxWidth: 480,
          }}
          className="max-[809px]:!max-w-full"
        >
          <h3 className="gobo-contact-form-h2" style={{ margin: 0 }}>
            Write to me
          </h3>

          <form
            onSubmit={handleSubmit}
            noValidate
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              width: '100%',
            }}
          >
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="Name"
                aria-label="Name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (errors.name) setErrors((p) => ({ ...p, name: undefined }))
                }}
                style={{
                  ...inputStyle,
                  borderColor: errors.name ? 'var(--gobo-error)' : 'var(--gobo-border)',
                }}
              />
              {errors.name && (
                <span
                  className="gobo-kicker-type"
                  style={{
                    position: 'absolute',
                    right: 18,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--gobo-error)',
                    pointerEvents: 'none',
                  }}
                >
                  {errors.name}
                </span>
              )}
            </div>

            <div style={{ position: 'relative' }}>
              <input
                type="email"
                placeholder="Email"
                aria-label="Email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (errors.email) setErrors((p) => ({ ...p, email: undefined }))
                }}
                style={{
                  ...inputStyle,
                  borderColor: errors.email ? 'var(--gobo-error)' : 'var(--gobo-border)',
                }}
              />
              {errors.email && (
                <span
                  className="gobo-kicker-type"
                  style={{
                    position: 'absolute',
                    right: 18,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--gobo-error)',
                    pointerEvents: 'none',
                  }}
                >
                  {errors.email}
                </span>
              )}
            </div>

            <div style={{ position: 'relative' }}>
              <textarea
                rows={5}
                placeholder="Message"
                aria-label="Message"
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value)
                  if (errors.message) setErrors((p) => ({ ...p, message: undefined }))
                }}
                style={{
                  ...inputStyle,
                  resize: 'vertical',
                  borderColor: errors.message ? 'var(--gobo-error)' : 'var(--gobo-border)',
                }}
              />
              {errors.message && (
                <span
                  className="gobo-kicker-type"
                  style={{
                    position: 'absolute',
                    right: 18,
                    top: 20,
                    color: 'var(--gobo-error)',
                    pointerEvents: 'none',
                  }}
                >
                  {errors.message}
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={status === 'sending' || status === 'sent'}
              className="gobo-send-btn"
              aria-live="polite"
              style={{
                width: '100%',
                height: 58,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                border: 0,
                borderRadius: 0,
                padding: '0 20px',
                background: status === 'sent' ? 'var(--gobo-sent)' : 'var(--gobo-ink)',
                color: 'var(--gobo-bg)',
                fontFamily: 'var(--font-geist-mono)',
                fontSize: 18,
                fontWeight: 500,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                cursor: status === 'idle' ? 'pointer' : 'default',
                transition: 'background 0.25s',
              }}
            >
              {status === 'sent' ? (
                <span>Message ready in mail</span>
              ) : (
                <>
                  <span className="br" aria-hidden="true">
                    [
                  </span>
                  <span>{status === 'sending' ? 'Preparing' : 'Send'}</span>
                  {status === 'idle' && (
                    <b
                      data-gobo-anim=""
                      aria-hidden="true"
                      style={{
                        display: 'block',
                        width: 11,
                        height: 19,
                        background: 'var(--gobo-bg)',
                        animation: 'goboBlink 1s steps(1) infinite',
                      }}
                    />
                  )}
                  <span className="br" aria-hidden="true">
                    ]
                  </span>
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </section>
  )
}
