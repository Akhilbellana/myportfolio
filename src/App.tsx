import { useCallback, useEffect, useRef, useState } from 'react'
import { ProjectEntry } from './data/resume'
import { ContactSection } from './components/ContactSection'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { ResumeSections } from './components/ResumeSections'
import { SplashSquares } from './components/SplashSquares'

export function App() {
  const [expandedProjectNumber, setExpandedProjectNumber] = useState<string | null>(null)
  const jumpToPanelRef = useRef<((panelIndex: number, instant?: boolean) => void) | null>(null)

  const navigateToSection = useCallback((id: string, instant = false) => {
    const panelMap: Record<string, number> = {
      insights: 0,
      education: 0,
      projects: 1,
      skills: 2,
      certifications: 3,
      achievements: 4,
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

  const handleSelectProject = useCallback((project: ProjectEntry) => {
    setExpandedProjectNumber(project.number)
    if (jumpToPanelRef.current && window.innerWidth >= 810) {
      jumpToPanelRef.current(1)
      return
    }
    window.setTimeout(() => {
      const target =
        document.getElementById(`project-${project.number}`) ||
        document.getElementById('projects')
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 60)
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
          onSelectProject={handleSelectProject}
          onNavigateSection={navigateToSection}
        />
        <ResumeSections
          expandedProjectNumber={expandedProjectNumber}
          onToggleProject={setExpandedProjectNumber}
          onJumpToPanelRef={jumpToPanelRef}
        />
        <ContactSection />
      </main>
      <Footer onNavigateSection={navigateToSection} />
    </div>
  )
}

export default App
