import { useState } from 'react'
import {
  Gauge,
  Target,
  Trophy,
  ListChecks,
  Hash,
  Lightbulb,
  Copy,
  Check,
  Sparkles,
  Briefcase,
} from 'lucide-react'

function StatCard({ icon, label, value }) {
  const Svg = icon
  return (
    <div
      className="rounded-xl border px-4 py-3 flex items-center gap-3"
      style={{ backgroundColor: 'var(--surface-inset)', borderColor: 'var(--surface-border)' }}
    >
      <div className="p-2 rounded-lg bg-teal-500/15 border border-teal-500/25">
        <Svg className="h-4 w-4" style={{ color: 'var(--readable-accent-strong)' }} />
      </div>
      <div>
        <p className="text-2xl font-display font-bold text-white leading-none">{value}</p>
        <p className="text-[11px] uppercase tracking-wider mt-1" style={{ color: 'var(--readable-subtle)' }}>
          {label}
        </p>
      </div>
    </div>
  )
}

export default function InsightsShowcase({ insights, quickStats }) {
  const [copied, setCopied] = useState(false)

  if (!insights && !quickStats) return null

  const focus = insights?.inferred_role_focus
  const band = insights?.experience_band
  const strengths = insights?.core_strengths?.length ? insights.core_strengths : []
  const highlights = insights?.career_highlights?.length ? insights.career_highlights : []
  const keywords = insights?.ats_keywords?.length ? insights.ats_keywords : []
  const improvements = insights?.resume_improvements?.length ? insights.resume_improvements : []

  const hasBody =
    focus ||
    band ||
    strengths.length ||
    highlights.length ||
    keywords.length ||
    improvements.length ||
    quickStats

  if (!hasBody) return null

  const copyKeywords = () => {
    const text = keywords.join(', ')
    if (!text || !navigator.clipboard?.writeText) return
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="glass-panel rounded-3xl p-8 animate-fade-up" style={{ color: 'var(--readable-fg)' }}>
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-8">
        <div>
          <h2 className="font-display text-xl font-bold text-white flex items-center gap-2 tracking-tight">
            <Gauge className="h-6 w-6" style={{ color: 'var(--readable-accent-strong)' }} strokeWidth={2} />
            Outcomes &amp; polish
          </h2>
          <p className="text-sm mt-1 max-w-xl" style={{ color: 'var(--readable-muted)' }}>
            Deeper signals for recruiters, ATS search, and how to strengthen your narrative—beyond a flat skill list.
          </p>
        </div>
        {(focus || band) && (
          <div className="flex flex-wrap gap-2 lg:justify-end">
            {focus ? (
              <span
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border text-white"
                style={{
                  background: 'linear-gradient(135deg, rgba(20,184,166,0.2), rgba(2,132,199,0.15))',
                  borderColor: 'rgba(45, 212, 191, 0.35)',
                }}
              >
                <Target className="h-4 w-4 shrink-0 text-teal-300" />
                {focus}
              </span>
            ) : null}
            {band ? (
              <span
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border"
                style={{
                  backgroundColor: 'var(--surface-inset)',
                  borderColor: 'var(--surface-border)',
                  color: 'var(--readable-fg)',
                }}
              >
                <Sparkles className="h-4 w-4 text-violet-300 shrink-0" />
                {band}
              </span>
            ) : null}
          </div>
        )}
      </div>

      {quickStats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 mb-10">
          <StatCard icon={Hash} label="Skills indexed" value={quickStats.skills_count ?? '—'} />
          <StatCard icon={Briefcase} label="Roles parsed" value={quickStats.roles_count ?? '—'} />
          <StatCard icon={ListChecks} label="Education rows" value={quickStats.education_count ?? '—'} />
          <StatCard icon={Trophy} label="Impact bullets" value={quickStats.highlight_bullets ?? '—'} />
          <StatCard icon={Sparkles} label="ATS terms" value={quickStats.keyword_terms ?? '—'} />
        </div>
      )}

      {strengths.length > 0 && (
        <section className="mb-10">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] mb-4 flex items-center gap-2 text-white">
            <Trophy className="h-3.5 w-3.5" style={{ color: 'var(--readable-accent-strong)' }} />
            Core strengths
          </h3>
          <ul className="grid sm:grid-cols-2 gap-3">
            {strengths.map((s, i) => (
              <li
                key={i}
                className="flex gap-3 rounded-xl px-4 py-3 border text-sm leading-snug text-white"
                style={{ backgroundColor: 'var(--surface-inset)', borderColor: 'var(--surface-border)' }}
              >
                <span
                  className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold"
                  style={{ backgroundColor: 'rgba(45,212,191,0.15)', color: 'var(--readable-accent-strong)' }}
                >
                  {i + 1}
                </span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {highlights.length > 0 && (
        <section className="mb-10">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] mb-4 flex items-center gap-2 text-white">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            Career highlights
          </h3>
          <ol className="space-y-3">
            {highlights.map((h, i) => (
              <li
                key={i}
                className="relative pl-6 text-sm leading-relaxed border-l-2"
                style={{ borderColor: 'rgba(251,191,36,0.4)', color: 'var(--readable-muted)' }}
              >
                <span
                  className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full"
                  style={{ backgroundColor: '#fbbf24' }}
                />
                <span style={{ color: 'var(--readable-fg)' }}>{h}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {keywords.length > 0 && (
        <section className="mb-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] flex items-center gap-2 text-white">
              <Hash className="h-3.5 w-3.5 text-sky-300" />
              ATS &amp; keyword cloud
            </h3>
            <button
              type="button"
              onClick={copyKeywords}
              className="inline-flex items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold border transition-colors hover:bg-white/5"
              style={{ borderColor: 'var(--surface-border)', color: 'var(--readable-fg)' }}
            >
              {copied ? <Check className="h-3.5 w-3.5 text-teal-300" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy all'}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {keywords.map((k, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-md text-xs font-medium border"
                style={{
                  backgroundColor: 'rgba(56, 189, 248, 0.08)',
                  borderColor: 'rgba(56, 189, 248, 0.25)',
                  color: '#e0f2fe',
                }}
              >
                {k}
              </span>
            ))}
          </div>
        </section>
      )}

      {improvements.length > 0 && (
        <section>
          <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] mb-4 flex items-center gap-2 text-white">
            <Lightbulb className="h-3.5 w-3.5 text-amber-200" />
            Smart upgrades
          </h3>
          <div className="space-y-3">
            {improvements.map((item, i) => (
              <div
                key={i}
                className="rounded-xl border p-4"
                style={{ backgroundColor: 'var(--surface-inset)', borderColor: 'var(--surface-border)' }}
              >
                <p className="font-semibold text-white flex items-start gap-2">
                  <span className="text-teal-400 font-bold tabular-nums">{i + 1}.</span>
                  {item.title}
                </p>
                {item.detail ? (
                  <p className="text-sm mt-2 leading-relaxed pl-6" style={{ color: 'var(--readable-muted)' }}>
                    {item.detail}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
