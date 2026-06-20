import { ExternalLink, TrendingUp } from 'lucide-react'

export default function JobCard({ job, rank }) {
  const score = Number(job.match_score ?? job.similarity_score ?? 0)
  const displayScore = Math.min(100, Math.max(0, Math.round(score * 10) / 10))

  return (
    <div
      className="group relative rounded-2xl p-5 border transition-all duration-300 shadow-lg hover:border-teal-400/50"
      style={{ backgroundColor: 'var(--surface-inset)', borderColor: 'var(--surface-border)' }}
    >
      {rank != null && (
        <span className="absolute -left-1 top-5 flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-bold border transition-colors bg-zinc-900 text-zinc-300 border-zinc-600 group-hover:text-teal-300 group-hover:border-teal-500/50">
          {rank}
        </span>
      )}
      <div className={rank != null ? 'pl-6' : ''}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-3">
          <div>
            <h3 className="font-display font-bold text-lg text-white group-hover:text-teal-200 transition-colors leading-tight pr-2">
              {job.title}
            </h3>
            <p className="text-xs font-semibold text-sky-400/90 uppercase tracking-wider mt-1">{job.company}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 self-start rounded-full bg-emerald-500/15 border border-emerald-500/25 px-3 py-1">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
            <span className="text-xs font-bold text-emerald-300 tabular-nums">{displayScore}%</span>
          </div>
        </div>

        <p
          className="text-sm leading-relaxed mb-4 whitespace-pre-wrap break-words"
          style={{ color: 'var(--readable-muted)' }}
        >
          {job.description}
        </p>

        {job.skills?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {job.skills.slice(0, 8).map((skill, i) => (
              <span
                key={i}
                className="text-[11px] font-medium px-2 py-0.5 rounded-md border text-white"
                style={{
                  backgroundColor: '#18181b',
                  borderColor: 'var(--surface-border)',
                }}
              >
                {skill}
              </span>
            ))}
            {job.skills.length > 8 && (
              <span className="text-[11px] px-2 py-0.5" style={{ color: 'var(--readable-subtle)' }}>
                +{job.skills.length - 8}
              </span>
            )}
          </div>
        )}

        <button
          type="button"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-sky-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-teal-500/15 hover:shadow-teal-500/25 hover:brightness-110 active:scale-[0.98] transition-all"
        >
          View role
          <ExternalLink className="h-4 w-4 opacity-90" />
        </button>
      </div>
    </div>
  )
}
