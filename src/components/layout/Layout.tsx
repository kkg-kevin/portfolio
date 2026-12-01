import { Outlet } from 'react-router'
import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { useScrollToHash } from '../../hooks/useScrollToHash'
import { Header } from '../navigation/Header'
import { Footer } from './Footer'
import { DeveloperTerminal, DeveloperTerminalProvider } from '../interactions/DeveloperTerminal'

export function Layout() {
  useScrollToHash()
  const [progress, setProgress] = useState(0)
  const [showBackToTop, setShowBackToTop] = useState(false)

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0)
      setShowBackToTop(window.scrollY > 700)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <DeveloperTerminalProvider>
      <>
        <div aria-hidden="true" className="fixed left-0 top-0 z-[80] h-0.5 bg-accent transition-[width]" style={{ width: `${progress}%` }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-bg"
        >
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="outline-none">
          <Outlet />
        </main>
        <Footer />
        {showBackToTop ? (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-20 right-5 z-40 flex size-11 items-center justify-center rounded-lg border border-line-strong bg-card text-ink shadow-lg shadow-shadow hover:border-accent"
            aria-label="Back to top"
          >
            <ArrowUp aria-hidden="true" className="size-4" />
          </button>
        ) : null}
        <DeveloperTerminal />
      </>
    </DeveloperTerminalProvider>
  )
}
