import { EXPERIENCE_AND_EDUCATION } from '../data/portfolio';

export function ExperienceSection() {
  return (
    <section
      id="experience"
      className="border-b py-20 sm:py-24"
      style={{ borderColor: 'var(--border-hairline)' }}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="mb-12">
          <p className="text-xs font-medium mb-3" style={{ color: 'var(--text-muted)' }}>
            My journey
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Experience &amp; Education
          </h2>
        </div>

        <div
          className="border-t"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          {EXPERIENCE_AND_EDUCATION.map((item) => (
            <article
              key={item.id}
              className="py-10 border-b grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div className="lg:col-span-4 space-y-1.5">
                <p
                  className="font-mono-data text-xs font-medium"
                  style={{ color: 'var(--accent)' }}
                >
                  {item.period}
                </p>
                <h3
                  className="font-display text-xl font-bold tracking-tight"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {item.organization}
                </h3>
                <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {item.role}
                </p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {item.location}
                </p>
              </div>

              <div className="lg:col-span-8 flex flex-col justify-between gap-5">
                <ul className="space-y-2.5 text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
                  {item.points.map((pt) => (
                    <li key={pt} className="leading-relaxed">
                      {pt}
                    </li>
                  ))}
                </ul>

                <p
                  className="font-mono-data text-xs"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {item.stack.join(' · ')}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
