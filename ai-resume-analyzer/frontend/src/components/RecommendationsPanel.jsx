import { BookOpen, Compass, Wrench, Clock } from 'lucide-react'

export default function RecommendationsPanel({ recommendations }) {
  if (!recommendations) return null

  const intro = (recommendations.coach_intro || '').trim()
  const horizon = (recommendations.time_horizon_hint || '').trim()
  const roadmap = recommendations.roadmap || []
  const missing = recommendations.missing_skills || []
  const tools = recommendations.recommended_tools || []

  const hasContent =
    intro || horizon || roadmap.length > 0 || missing.length > 0 || tools.length > 0

  if (!hasContent) return null

  return (
    <div className="glass-panel rounded-3xl p-8 relative overflow-hidden animate-fade-up">
      <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />
      <div className="relative z-10">
        <h2 className="font-display text-xl font-bold text-white mb-1 flex items-center gap-2 tracking-tight">
          <Compass className="h-5 w-5 text-violet-400" strokeWidth={2} />
          Growth roadmap
        </h2>
        <p className="text-sm mb-6 max-w-xl" style={{ color: 'var(--readable-muted)' }}>
          Deeper, ordered learning design with concrete resources—not generic advice.
        </p>

        {intro && (
          <div
            className="mb-6 p-5 rounded-2xl border text-sm leading-relaxed"
            style={{
              borderColor: 'rgba(167,139,250,0.35)',
              backgroundColor: 'rgba(88,28,135,0.12)',
              color: 'var(--readable-fg)',
            }}
          >
            {intro}
          </div>
        )}

        {horizon && (
          <div
            className="mb-8 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold border"
            style={{
              borderColor: 'var(--surface-border)',
              backgroundColor: 'var(--surface-inset)',
              color: 'var(--readable-accent-strong)',
            }}
          >
            <Clock className="h-4 w-4 shrink-0" />
            {horizon}
          </div>
        )}

        {missing.length > 0 && (
          <div className="mb-8">
            <h3
              className="text-[11px] font-bold uppercase tracking-[0.2em] mb-3"
              style={{ color: 'var(--readable-subtle)' }}
            >
              Skill gaps
            </h3>
            <div className="flex flex-wrap gap-2">
              {missing.map((s, i) => (
                <span
                  key={i}
                  className="px-3 py-1 rounded-lg text-xs font-semibold bg-amber-500/10 text-amber-200 border border-amber-500/25"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {roadmap.length > 0 && (
          <div className="mb-8">
            <h3
              className="text-[11px] font-bold uppercase tracking-[0.2em] mb-4 flex items-center gap-2"
              style={{ color: 'var(--readable-subtle)' }}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Action plan
            </h3>
            <ol className="space-y-4">
              {roadmap.map((step, i) => (
                <li
                  key={i}
                  className="flex gap-4 group"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500/20 to-sky-500/10 border border-white/10 text-sm font-bold text-teal-300 group-hover:border-teal-400/30 transition-colors">
                    {step.step ?? i + 1}
                  </span>
                  <div>
                    <p className="font-semibold text-white leading-snug">{step.summary}</p>
                    {step.description && (
                      <p className="text-sm mt-1 leading-relaxed" style={{ color: 'var(--readable-muted)' }}>
                        {step.description}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}

        {tools.length > 0 && (
          <div>
            <h3
              className="text-[11px] font-bold uppercase tracking-[0.2em] mb-3 flex items-center gap-2"
              style={{ color: 'var(--readable-subtle)' }}
            >
              <Wrench className="h-3.5 w-3.5" />
              Tools & resources
            </h3>
            <ul className="flex flex-wrap gap-2">
              {tools.map((t, i) => (
                <li
                  key={i}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border text-white"
                  style={{
                    backgroundColor: 'var(--surface-inset)',
                    borderColor: 'var(--surface-border)',
                  }}
                >
                  {t}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
