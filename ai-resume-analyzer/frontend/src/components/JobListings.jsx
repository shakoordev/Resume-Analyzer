import { Layers } from 'lucide-react'
import JobCard from './JobCard'

export default function JobListings({ jobs }) {
  if (!jobs || jobs.length === 0) return null

  return (
    <div className="glass-panel rounded-3xl p-8 h-full flex flex-col relative overflow-hidden animate-fade-up">
      <div className="absolute right-0 top-0 h-32 w-32 bg-sky-500/10 blur-3xl rounded-full pointer-events-none" />
      <h2 className="font-display text-xl font-bold text-white mb-1 flex items-center justify-between relative z-10 tracking-tight">
        <span className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-sky-400" />
          Role matches
        </span>
        <span className="text-[10px] font-bold uppercase tracking-widest text-sky-300/90 px-2.5 py-1 rounded-full bg-sky-500/10 border border-sky-500/25">
          Vector search
        </span>
      </h2>
      <p className="text-sm mb-8 relative z-10" style={{ color: 'var(--readable-muted)' }}>
        Ranked by semantic similarity to your skill profile.
      </p>

      <div className="space-y-5 flex-grow relative z-10">
        {jobs.map((job, index) => (
          <JobCard key={job.id || index} job={job} rank={index + 1} />
        ))}
      </div>
    </div>
  )
}
