import { useCallback, useEffect, useRef, useState } from 'react'
import { ResumeCategoryCard } from './data/resume'
import { ContactSection } from './components/ContactSection'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { ResumeSections } from './components/ResumeSections'
import { SplashSquares } from './components/SplashSquares'
import { CompanionOverlay } from './sprites'

export function App() {
  const [expandedProjectNumber, setExpandedProjectNumber] = useState<string | null>(null)
  const jumpToPanelRef = useRef<((panelIndex: number, instant?: boolean) => void) | null>(null)
  const horizontalTrackRef = useRef<HTMLDivElement>(null)

  const navigateToSection = useCallback((id: string, instant = false) => {
    const panelMap: Record<string, number> = {
      insights: 0,
      'about-me': 0,
      education: 1,
      projects: 2,
      skills: 3,
      coursework: 4,
      certifications: 5,
      achievements: 6,
      'coding-profiles': 7,
    }
    if (id in panelMap && jumpToPanelRef.current && window.innerWidth >= 810) {
      jumpToPanelRef.current(panelMap[id], instant)
      return
    }
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: (instant ? 'instant' : 'smooth') as ScrollBehavior, block: 'start' })
    }
  }, [])

  useEffect(() => {
    const hash = window.location.hash.replace('#', '')
    if (!hash) return
    const timer = window.setTimeout(() => {
      navigateToSection(hash, true)
    }, 150)
    return () => window.clearTimeout(timer)
  }, [navigateToSection])

  const handleSelectCard = useCallback((card: ResumeCategoryCard) => {
    if (jumpToPanelRef.current && window.innerWidth >= 810) {
      jumpToPanelRef.current(card.panelIndex)
      return
    }
    const target = document.getElementById(card.id)
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--gobo-bg)',
        color: 'var(--gobo-ink)',
      }}
    >
      <SplashSquares color="#0B0A0F" columns={16} phoneColumns={8} />
      <Header onNavigateSection={navigateToSection} />
      <main>
        <Hero
          onSelectCard={handleSelectCard}
          onNavigateSection={navigateToSection}
        />
        <ResumeSections
          expandedProjectNumber={expandedProjectNumber}
          onToggleProject={setExpandedProjectNumber}
          onJumpToPanelRef={jumpToPanelRef}
          trackRefExternal={horizontalTrackRef}
        />
        <ContactSection />
      </main>
      <Footer onNavigateSection={navigateToSection} />
      <CompanionOverlay
        horizontalTrackRef={horizontalTrackRef}
        hidden={expandedProjectNumber !== null}
      />
    </div>
  )
}

export default App
