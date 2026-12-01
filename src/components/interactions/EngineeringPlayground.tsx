import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Database, Network, Radio } from 'lucide-react'
import { SocialIcon } from '../ui/icons'
import { profile } from '../../data/profile'
import { projects } from '../../data/projects'
import { cn } from '../../lib/cn'

interface PublicRepo {
  name: string
  description: string | null
  html_url: string
  language: string | null
  updated_at: string
}

export function EngineeringPlayground() {
  const sectionRef = useRef<HTMLElement>(null)
  const [mode, setMode] = useState<'api' | 'database' | 'architecture'>('api')
  const [apiIndex, setApiIndex] = useState(0)
  const [projectSlug, setProjectSlug] = useState('mentorlink')
  const [repos, setRepos] = useState<PublicRepo[]>([])
  const [repoState, setRepoState] = useState<'loading' | 'ready' | 'empty' | 'error'>('loading')
  const selectedProject = projects.find((project) => project.slug === projectSlug) ?? projects[0]
  const apiExamples = [
    {
      method: 'GET',
      path: '/portfolio/projects',
      status: 200,
      response: JSON.stringify({ source: 'verified portfolio data', projects: projects.map(({ slug, name }) => ({ slug, name })) }, null, 2),
    },
    {
      method: 'GET',
      path: `/portfolio/projects/${selectedProject.slug}`,
      status: 200,
      response: JSON.stringify({
        name: selectedProject.name,
        category: selectedProject.category,
        stack: selectedProject.stack,
        mode: 'simulated',
      }, null, 2),
    },
    {
      method: 'GET',
      path: `/portfolio/projects/${selectedProject.slug}/architecture`,
      status: 200,
      response: JSON.stringify({ project: selectedProject.name, layers: selectedProject.caseStudy.architecture }, null, 2),
    },
  ]
  const dataLayers = selectedProject.caseStudy.architecture.filter((layer) =>
    /data|database|storage|knowledge base/i.test(layer.layer),
  )

  useEffect(() => {
    const controller = new AbortController()
    const loadRepositories = () => {
      fetch('https://api.github.com/users/kkg-kevin/repos?sort=updated&per_page=6', {
        headers: { Accept: 'application/vnd.github+json' },
        signal: controller.signal,
      })
        .then((response) => {
          if (!response.ok) throw new Error('GitHub data unavailable')
          return response.json() as Promise<PublicRepo[]>
        })
        .then((data) => {
          setRepos(data)
          setRepoState(data.length ? 'ready' : 'empty')
        })
        .catch((error) => {
          if (error instanceof DOMException && error.name === 'AbortError') return
          setRepoState('error')
        })
    }

    const section = sectionRef.current
    if (!section || typeof IntersectionObserver === 'undefined') {
      loadRepositories()
      return () => controller.abort()
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        loadRepositories()
      },
      { rootMargin: '200px' },
    )
    observer.observe(section)
    return () => {
      observer.disconnect()
      controller.abort()
    }
  }, [])

  const api = apiExamples[apiIndex]

  return (
    <section ref={sectionRef} id="playground" className="border-t border-line py-20 sm:py-24" aria-labelledby="playground-heading">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Engineering playground</p>
        <h2 id="playground-heading" className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Explore the stack behind the work</h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-ink-2">Explore each project's documented architecture. API responses are simulated from the portfolio content, not fetched from a project backend.</p>

        <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-[15rem_1fr]">
          <div className="bg-card p-3" role="tablist" aria-label="Engineering playground modes">
            {([
              ['api', 'API Explorer', Radio],
              ['database', 'Database Explorer', Database],
              ['architecture', 'Architecture Flow', Network],
            ] as const).map(([key, label, Icon]) => (
              <button key={key} type="button" role="tab" aria-selected={mode === key} onClick={() => setMode(key)} className={cn('flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition-colors', mode === key ? 'bg-raised text-ink' : 'text-ink-2 hover:text-ink')}>
                <Icon aria-hidden="true" className={cn('size-4', mode === key ? 'text-accent' : 'text-ink-3')} />
                {label}
              </button>
            ))}
          </div>

          <div className="min-h-[24rem] bg-bg p-5 sm:p-7">
            <label htmlFor="playground-project" className="block font-mono text-xs uppercase tracking-[0.12em] text-ink-3">
              Explore project
            </label>
            <select
              id="playground-project"
              value={projectSlug}
              onChange={(event) => {
                setProjectSlug(event.target.value)
                setApiIndex(0)
              }}
              className="mt-2 min-h-11 w-full rounded-lg border border-line bg-card px-3 text-sm text-ink sm:max-w-md"
            >
              {projects.map((project) => (
                <option key={project.slug} value={project.slug}>{project.name}</option>
              ))}
            </select>

            {mode === 'api' ? (
              <div>
                <div className="mt-5 flex flex-wrap gap-2" aria-label="Simulated API endpoints">
                  {apiExamples.map((example, index) => (
                    <button key={example.path} type="button" onClick={() => setApiIndex(index)} className={cn('rounded-md border px-3 py-2 font-mono text-xs', index === apiIndex ? 'border-accent text-accent' : 'border-line text-ink-2')}>
                      {example.method} {example.path}
                    </button>
                  ))}
                </div>
                <div className="mt-6 grid overflow-hidden rounded-xl border border-line sm:grid-cols-2">
                  <div className="border-b border-line p-4 sm:border-b-0 sm:border-r">
                    <p className="font-mono text-xs text-ink-3">Request</p>
                    <pre className="mt-3 overflow-x-auto font-mono text-sm text-ink">{api.method} {api.path}</pre>
                    <p className="mt-5 text-xs text-ink-3">Simulated response, generated from this portfolio's project data. No server request is made.</p>
                  </div>
                  <div className="p-4">
                    <p className="font-mono text-xs text-mint">{api.status} OK</p>
                    <pre className="mt-3 overflow-x-auto font-mono text-sm text-ink-2">{api.response}</pre>
                  </div>
                </div>
              </div>
            ) : null}

            {mode === 'database' ? (
              <div>
                <p className="mt-5 text-sm text-ink-2">Storage details documented for {selectedProject.name}:</p>
                {dataLayers.length ? (
                  <ul className="mt-4 space-y-3">
                    {dataLayers.map((layer) => (
                      <li key={layer.layer} className="rounded-xl border border-line p-4">
                        <p className="font-medium text-ink">{layer.layer}</p>
                        <p className="mt-2 text-sm leading-relaxed text-ink-2">{layer.detail}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 rounded-xl border border-line p-4 text-sm leading-relaxed text-ink-2">
                    A database schema or storage layer is not documented for this project, so no entities or relationships are shown here.
                  </p>
                )}
                <p className="mt-4 text-xs leading-relaxed text-ink-3">Only the storage information described in the project case study is shown; unpublished field-level schemas are not inferred.</p>
              </div>
            ) : null}

            {mode === 'architecture' ? (
              <div>
                <p className="mt-5 text-sm text-ink-2">Documented architecture for {selectedProject.name}:</p>
                <ol className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-stretch sm:gap-2">
                  {selectedProject.caseStudy.architecture.map((layer, index) => (
                    <li key={layer.layer} className="flex items-center gap-3">
                      <div className="rounded-xl border border-line bg-card px-4 py-3">
                        <p className="font-mono text-[10px] text-accent">{String(index + 1).padStart(2, '0')}</p>
                        <p className="mt-1 text-sm font-medium text-ink">{layer.layer}</p>
                        <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-2">{layer.detail}</p>
                      </div>
                      {index < selectedProject.caseStudy.architecture.length - 1 ? <span aria-hidden="true" className="hidden text-accent sm:inline">→</span> : null}
                    </li>
                  ))}
                </ol>
                <p className="mt-4 text-xs text-ink-3">This is a simplified sequence from the case study, not a live system diagram.</p>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-line bg-card p-5 sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-accent">GitHub</p>
              <h3 className="mt-2 text-xl font-semibold text-ink">Public repositories</h3>
            </div>
            <a href={profile.github.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line px-3 text-sm text-ink-2 hover:text-ink">
              <SocialIcon id="github" className="size-4" />
              View profile
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </a>
          </div>
          {repoState === 'loading' ? <p className="mt-5 text-sm text-ink-3">Loading public repositories…</p> : null}
          {repoState === 'error' || repoState === 'empty' ? <p className="mt-5 text-sm text-ink-3">Live repository data is unavailable. Visit the GitHub profile for the current public repository list.</p> : null}
          {repoState === 'ready' ? (
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {repos.map((repo) => (
                <li key={repo.name}>
                  <a href={repo.html_url} target="_blank" rel="noopener noreferrer" className="block h-full rounded-xl border border-line p-4 transition-colors hover:border-line-strong">
                    <p className="font-medium text-ink">{repo.name}</p>
                    <p className="mt-2 min-h-10 text-sm leading-relaxed text-ink-2">{repo.description ?? 'No description supplied.'}</p>
                    {repo.language ? <p className="mt-3 font-mono text-xs text-accent">{repo.language}</p> : null}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  )
}
