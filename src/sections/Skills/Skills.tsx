import { useState } from 'react'
import { Check } from 'lucide-react'
import { Section } from '../../components/layout/Section'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { skillGroups } from '../../data/skills'
import { projects } from '../../data/projects'
import { cn } from '../../lib/cn'

export function Skills() {
  const [selected, setSelected] = useState<string>(skillGroups.flatMap((group) => group.skills)[0])
  const group = skillGroups.find((item) => item.skills.includes(selected))
  const relatedProjects = projects.filter((project) => project.stack.includes(selected))

  return (
    <Section id="skills" labelledBy="skills-heading">
      <Reveal>
        <SectionHeading
          id="skills-heading"
          eyebrow="Technical skills"
          title="What I work with"
          description="Grouped by where each tool sits in the stack. These are technologies I have used in professional work, projects or coursework."
        />
      </Reveal>

      <Reveal>
        {/* One panel divided by hairlines: the gap shows the line colour behind the cells. */}
        <ul className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((group, index) => (
            <li key={group.title} className="bg-bg p-6 sm:p-7">
              <p aria-hidden="true" className="font-mono text-xs text-accent">
                {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-3 text-lg font-semibold tracking-tight text-ink">{group.title}</h3>
              <p className="mt-1 text-sm text-ink-3">{group.description}</p>
              <ul aria-label={`${group.title} skills`} className="mt-5 flex flex-wrap gap-1.5">
                {group.skills.map((skill) => (
                  <li key={skill}>
                    <button
                      type="button"
                      aria-pressed={selected === skill}
                      onClick={() => setSelected(skill)}
                      className={cn(
                        'inline-flex min-h-8 items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-xs transition-colors',
                        selected === skill
                          ? 'border-accent bg-accent/10 text-accent'
                          : 'border-line bg-bg-alt text-ink-2 hover:border-line-strong hover:text-ink',
                      )}
                    >
                      {selected === skill ? <Check aria-hidden="true" className="size-3" /> : null}
                      {skill}
                    </button>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Reveal>
      {group ? (
        <Reveal>
          <aside aria-live="polite" className="mt-6 grid gap-5 rounded-2xl border border-line bg-card p-5 sm:grid-cols-[1fr_1.25fr] sm:p-7">
            <div>
              <p className="font-mono text-xs text-accent">{group.title}</p>
              <h3 className="mt-2 text-2xl font-semibold text-ink">{selected}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-2">{group.description} Demonstrated through professional work, projects or coursework in this portfolio.</p>
            </div>
            <div>
              <p className="font-mono text-xs text-ink-3">Where it appears</p>
              {relatedProjects.length ? (
                <ul className="mt-3 space-y-2">
                  {relatedProjects.map((project) => (
                    <li key={project.slug} className="flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2.5 text-sm">
                      <span className="text-ink">{project.name}</span>
                      <span className="hidden font-mono text-xs text-ink-3 sm:inline">{project.category}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-ink-2">Used across the experience and coursework recorded in this portfolio.</p>
              )}
            </div>
          </aside>
        </Reveal>
      ) : null}
    </Section>
  )
}
