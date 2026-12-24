import { SKILL_GROUPS } from '../data/portfolio';

export function SkillsSection() {
  return (
    <section
      id="skills"
      className="border-b py-20 sm:py-24"
      style={{ borderColor: 'var(--border-hairline)' }}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="mb-12">
          <p className="text-xs font-medium mb-3" style={{ color: 'var(--text-muted)' }}>
            What I bring
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-3"
            style={{ color: 'var(--text-primary)' }}
          >
            Skills &amp; Expertise
          </h2>
          <p className="text-base max-w-xl" style={{ color: 'var(--text-secondary)' }}>
            Built through consistent daily practice and shipping real-world projects.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SKILL_GROUPS.map((skill) => (
            <div
              key={skill.id}
              className="rounded-2xl border p-6 flex flex-col justify-between gap-5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <div>
                <div className="flex items-baseline justify-between gap-4 mb-2">
                  <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    {skill.shortLabel}
                  </span>
                  <span
                    className="font-mono-data text-sm font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {skill.percentage}%
                  </span>
                </div>

                <h3
                  className="font-display text-lg font-bold tracking-tight mb-4"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {skill.name}
                </h3>

                {/* Hairline progress meter */}
                <div
                  className="w-full h-1.5 rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--track-bg)' }}
                  role="progressbar"
                  aria-valuenow={skill.percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${skill.name} proficiency`}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${skill.percentage}%`,
                      backgroundColor: 'var(--accent)',
                    }}
                  />
                </div>
              </div>

              <p
                className="font-mono-data text-xs pt-3 border-t"
                style={{
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-secondary)',
                }}
              >
                {skill.tools.join(' · ')}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
