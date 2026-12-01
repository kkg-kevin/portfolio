import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { Terminal, X } from 'lucide-react'
import { useNavigate } from 'react-router'
import { experience } from '../../data/experience'
import { profile, socials } from '../../data/profile'
import { projects } from '../../data/projects'
import { skillGroups } from '../../data/skills'
import { applyTheme, getTheme } from '../../lib/theme'
import { cn } from '../../lib/cn'

interface TerminalLine {
  id: number
  kind: 'command' | 'output' | 'error'
  text: string
}

const commands = [
  'help', 'about', 'whoami', 'skills', 'projects', 'project', 'open',
  'experience', 'education', 'work', 'playground', 'contact', 'links', 'go', 'github',
  'repo', 'resume', 'cv', 'theme', 'home', 'privacy', 'clear',
]

const helpText = [
  'PORTFOLIO',
  '  about, whoami       About Kevin',
  '  skills              View technical skills',
  '  experience          View professional experience',
  '  education           View education',
  '  contact             Contact details and form',
  '  links               Email, phone and social profile links',
  '',
  'PROJECTS',
  '  work, projects      List projects and open the Work section',
  '  project <name>      Open a matching project case study',
  '  projects <name>     Alias for "project <name>"',
  '  open <name>         Alias for "project <name>"',
  '  playground          Open the Engineering Playground',
  '',
  'NAVIGATION & TOOLS',
  '  go <section>        Go to work, experience, skills, playground, about, or contact',
  '  home                Return to the home page',
  '  github, repo        Open the GitHub profile',
  '  resume, cv          Open the downloadable CV',
  '  theme [dark|light]  Show or change the colour theme',
  '  privacy             Open the privacy notice',
  '  clear               Clear terminal output',
  '  help                Show this command list',
].join('\n')

interface DeveloperTerminalProps {
  variant?: 'floating' | 'inline'
}

interface TerminalSession {
  lines: TerminalLine[]
  commandHistory: string[]
  runCommand: (raw: string) => void
}

const TerminalSessionContext = createContext<TerminalSession | null>(null)

export function DeveloperTerminalProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const [lines, setLines] = useState<TerminalLine[]>([
    { id: 1, kind: 'output', text: 'portfolio shell v1.0\nExplore projects, skills, experience and contact information.\nType "help" or choose a command below.' },
  ])
  const [commandHistory, setCommandHistory] = useState<string[]>([])
  const nextId = useRef(2)

  const append = (kind: TerminalLine['kind'], text: string) => {
    setLines((current) => [...current, { id: nextId.current++, kind, text }])
  }

  const runCommand = (raw: string) => {
    const command = raw.trim().toLowerCase()
    if (!command) return
    setCommandHistory((current) => [...current, raw])
    append('command', `$ ${raw}`)

    if (command === 'clear') {
      setLines([])
      return
    }

    if (command === 'help') {
      append('output', helpText)
    } else if (command === 'work' || command === 'projects') {
      append('output', projects.map((project) => `${project.name} — /work/${project.slug}`).join('\n'))
      navigate('/#work')
    } else if (command.startsWith('open ') || command.startsWith('project ') || command.startsWith('projects ')) {
      const query = command.replace(/^(open|project|projects)\s+/, '').trim()
      const project = projects.find((item) => item.slug.includes(query) || item.name.toLowerCase().includes(query))
      if (project) {
        append('output', `Opening ${project.name}`)
        navigate(`/work/${project.slug}`)
      } else {
        append('error', `Project not found: ${query}. Type "projects" to list available work.`)
      }
    } else if (command === 'about' || command === 'whoami') {
      append('output', `${profile.name} - ${profile.title}, ${profile.location}. ${profile.hero.intro}`)
      navigate('/#about')
    } else if (command === 'skills') {
      append('output', skillGroups.map((group) => `${group.title}: ${group.skills.join(', ')}`).join('\n'))
      navigate('/#skills')
    } else if (command === 'experience') {
      append('output', experience.map((entry) => `${entry.period}: ${entry.role} at ${entry.organisation}`).join('\n'))
      navigate('/#experience')
    } else if (command === 'education') {
      append('output', `${profile.education.degree}, ${profile.education.major}. ${profile.education.institution} (${profile.education.period}).`)
      navigate('/#about')
    } else if (command === 'contact') {
      append('output', `Email: ${profile.email}\nPhone: ${profile.phone.display}\nGitHub: ${profile.github.href}\nLocation: ${profile.location}`)
      navigate('/#contact')
    } else if (command === 'links') {
      append('output', [`Email: mailto:${profile.email}`, `Phone: ${profile.phone.href}`, ...socials.map((social) => `${social.name}: ${social.href}`)].join('\n'))
    } else if (command === 'playground') {
      append('output', 'Opening Engineering Playground')
      navigate('/#playground')
    } else if (command.startsWith('go ')) {
      const sectionAliases: Record<string, string> = {
        work: 'work', projects: 'work', experience: 'experience', skills: 'skills',
        playground: 'playground', about: 'about', education: 'about', contact: 'contact',
      }
      const section = command.slice(3).trim()
      const sectionId = sectionAliases[section]
      if (sectionId) {
        append('output', `Navigating to ${section}`)
        navigate(`/#${sectionId}`)
      } else {
        append('error', `Unknown section: ${section}. Type "help" to see valid sections.`)
      }
    } else if (command === 'home') {
      append('output', 'Returning to the home page')
      navigate('/')
    } else if (command === 'privacy') {
      append('output', 'Opening privacy notice')
      navigate('/privacy')
    } else if (command === 'github' || command === 'repo') {
      append('output', `Opening ${profile.github.href}`)
      window.open(profile.github.href, '_blank', 'noopener,noreferrer')
    } else if (command === 'resume' || command === 'cv') {
      append('output', `Opening ${profile.cv.fileName}`)
      window.open(profile.cv.href, '_blank')
    } else if (command === 'theme' || command.startsWith('theme ')) {
      const requestedTheme = command.slice('theme'.length).trim()
      if (!requestedTheme) {
        append('output', `Current theme: ${getTheme()}. Use "theme dark" or "theme light" to change it.`)
      } else if (requestedTheme === 'dark' || requestedTheme === 'light') {
        applyTheme(requestedTheme)
        append('output', `Theme changed to ${requestedTheme}.`)
      } else {
        append('error', 'Usage: theme [dark|light]')
      }
    } else if (command === 'project' || command === 'open' || command === 'go') {
      append('error', 'Missing argument. Use "project <name>" or "go <section>". Type "help" for the command list.')
    } else {
      append('error', `Command not found: ${raw}. Type "help" for available commands.`)
    }
  }

  return (
    <TerminalSessionContext.Provider value={{ lines, commandHistory, runCommand }}>
      {children}
    </TerminalSessionContext.Provider>
  )
}

function useTerminalSession() {
  const session = useContext(TerminalSessionContext)
  if (!session) throw new Error('DeveloperTerminal must be rendered inside DeveloperTerminalProvider.')
  return session
}

export function DeveloperTerminal({ variant = 'floating' }: DeveloperTerminalProps) {
  const inline = variant === 'inline'
  const [open, setOpen] = useState(inline)
  const [input, setInput] = useState('')
  const [historyIndex, setHistoryIndex] = useState(-1)
  const { lines, commandHistory, runCommand } = useTerminalSession()
  const inputRef = useRef<HTMLInputElement>(null)
  const outputRef = useRef<HTMLDivElement>(null)
  const launcherRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (inline) return
    const onShortcut = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onShortcut)
    return () => window.removeEventListener('keydown', onShortcut)
  }, [inline])

  useEffect(() => {
    if (inline || !open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.requestAnimationFrame(() => inputRef.current?.focus())
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [inline, open])

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight
    }
  }, [lines])

  const execute = (raw: string) => {
    runCommand(raw)
    setInput('')
    setHistoryIndex(-1)
    window.requestAnimationFrame(() => inputRef.current?.focus())
  }

  const closeFloating = () => {
    setOpen(false)
    window.requestAnimationFrame(() => launcherRef.current?.focus())
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    execute(input)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowUp' && commandHistory.length) {
      event.preventDefault()
      const nextIndex = historyIndex < 0 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1)
      setHistoryIndex(nextIndex)
      setInput(commandHistory[nextIndex])
    }
    if (event.key === 'ArrowDown' && historyIndex >= 0) {
      event.preventDefault()
      const nextIndex = historyIndex + 1
      if (nextIndex >= commandHistory.length) {
        setHistoryIndex(-1)
        setInput('')
      } else {
        setHistoryIndex(nextIndex)
        setInput(commandHistory[nextIndex])
      }
    }
  }

  const onDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && !inline) {
      event.preventDefault()
      closeFloating()
      return
    }
    if (event.key !== 'Tab' || inline || !dialogRef.current) return

    const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), a[href], select:not([disabled]), textarea:not([disabled])',
    )
    if (!focusable.length) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const suggestions = input.trim()
    ? commands.filter((command) => command.startsWith(input.trim().toLowerCase()))
    : []

  return (
    <>
      {!inline ? (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex min-h-11 items-center gap-2 rounded-lg border border-line-strong bg-card px-3 text-sm text-ink shadow-lg shadow-shadow transition-colors hover:border-accent"
          aria-label="Open developer terminal"
          title="Open developer terminal (Ctrl or Cmd + K)"
        >
          <Terminal aria-hidden="true" className="size-4 text-accent" />
          <span className="hidden sm:inline">Terminal</span>
        </button>
      ) : null}

      {open ? (
        <div
          className={inline ? 'contents' : 'fixed inset-0 z-[60] bg-black/55'}
          onMouseDown={(event) => {
            if (!inline && event.target === event.currentTarget) closeFloating()
          }}
        >
          <div
            ref={dialogRef}
            className={cn(
              'terminal-window overflow-hidden border border-line-strong bg-[var(--terminal-background)] text-[var(--terminal-text)]',
              inline
                ? 'h-[19rem] rounded-xl shadow-xl shadow-[#040713]/20 sm:h-[21rem]'
                : 'fixed inset-x-3 bottom-4 z-[70] max-h-[70dvh] rounded-xl shadow-2xl sm:bottom-6 sm:left-auto sm:right-6 sm:w-[34rem]',
            )}
            role={inline ? undefined : 'dialog'}
            aria-modal={inline ? undefined : 'true'}
            aria-label="Developer terminal"
            onKeyDown={onDialogKeyDown}
          >
            <div className="flex h-11 items-center justify-between border-b border-[var(--terminal-rule)] px-3">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-[#ff6b6b]" />
                <span className="size-2 rounded-full bg-[#ffd43b]" />
                <span className="size-2 rounded-full bg-[#51cf66]" />
                <span className="ml-2 font-mono text-xs text-[var(--terminal-muted)]">portfolio@kevin:~</span>
              </div>
              {!inline ? (
                <button type="button" onClick={closeFloating} aria-label="Close terminal" className="flex size-8 items-center justify-center rounded-md text-[var(--terminal-muted)] hover:bg-[var(--terminal-hover)] hover:text-[var(--terminal-text)]">
                  <X aria-hidden="true" className="size-4" />
                </button>
              ) : null}
            </div>
            <div ref={outputRef} className={cn('overflow-y-auto px-4 py-3 font-mono text-xs leading-relaxed sm:text-sm', inline ? 'h-[calc(100%-8.5rem)]' : 'max-h-[calc(70dvh-8.5rem)]')} aria-live="polite">
              {lines.map((line) => (
                <pre key={line.id} className={cn('whitespace-pre-wrap break-words', line.kind === 'command' && 'mt-2 text-[var(--terminal-command)]', line.kind === 'error' && 'text-[var(--terminal-error)]')}>{line.text}</pre>
              ))}
              {suggestions.length ? (
                <p className="mt-2 text-[11px] text-[var(--terminal-subtle)]">Suggestions: {suggestions.slice(0, 5).join(', ')}</p>
              ) : null}
            </div>
            <form onSubmit={onSubmit} className="border-t border-[var(--terminal-rule)] px-3 py-2 font-mono text-sm">
              {inline ? (
                <div className="mb-2 flex gap-1.5 overflow-x-auto" aria-label="Suggested terminal commands">
                  {['help', 'projects', 'skills', 'experience', 'contact'].map((command) => (
                    <button
                      key={command}
                      type="button"
                      onClick={() => execute(command)}
                      className="shrink-0 rounded border border-[var(--terminal-rule)] px-2 py-1 text-[11px] text-[var(--terminal-muted)] hover:border-[var(--terminal-hover-border)] hover:text-[var(--terminal-command)]"
                    >
                      {command}
                    </button>
                  ))}
                </div>
              ) : null}
              <div className="terminal-input-row flex items-center">
                <label htmlFor={`terminal-command-${variant}`} className="mr-2 text-[var(--terminal-prompt)]">$</label>
                <span aria-hidden="true" className="terminal-cursor mr-2 h-4 w-0.5 shrink-0 bg-[var(--terminal-prompt)]" />
                <input
                  ref={inputRef}
                  id={`terminal-command-${variant}`}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder="Type a command, e.g. help"
                  autoComplete="off"
                  spellCheck={false}
                  aria-label="Terminal command"
                  className="min-w-0 flex-1 bg-transparent text-[var(--terminal-text)] outline-none placeholder:text-[var(--terminal-subtle)]"
                />
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  )
}
