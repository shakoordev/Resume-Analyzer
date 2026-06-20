import { Sparkles, GraduationCap, Briefcase } from 'lucide-react'

const muted = { color: 'var(--readable-muted)' }
const subtle = { color: 'var(--readable-subtle)' }
const accent = { color: 'var(--readable-accent-strong)' }

export default function ProfileDashboard({ result }) {
  if (!result) return null

  const skills = result.parsed_skills || []
  const meta = result.analysis_meta || {}
  const mode = meta.mode === 'structured' ? 'High-fidelity parse' : meta.mode === 'legacy' ? 'Standard parse' : null

  return (
    <div className="glass-panel rounded-3xl p-8 h-full animate-fade-up" style={{ color: 'var(--readable-fg)' }}>
      <div
        className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8 pb-6 border-b"
        style={{ borderColor: 'var(--surface-border)' }}
      >
        <div>
          <h2 className="font-display text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="h-5 w-5 shrink-0" style={accent} strokeWidth={2} />
            Profile insights
          </h2>
          <p className="text-sm mt-1" style={muted}>
            Extracted from your document with Gemini.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 justify-end">
          {skills.length > 0 && (
            <span
              className="text-xs font-semibold px-3 py-1 rounded-full border"
              style={{
                color: 'var(--readable-accent-strong)',
                backgroundColor: 'rgba(45, 212, 191, 0.12)',
                borderColor: 'rgba(45, 212, 191, 0.35)',
              }}
            >
              {skills.length} skills
            </span>
          )}
          {mode && (
            <span
              className="text-xs font-semibold px-3 py-1 rounded-full border text-white"
              style={{ backgroundColor: 'var(--surface-inset)', borderColor: 'var(--surface-border)' }}
            >
              {mode}
            </span>
          )}
          {meta.truncated && (
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/20 text-amber-100 border border-amber-400/40">
              Long doc truncated
            </span>
          )}
        </div>
      </div>

      {result.professional_summary && (
        <div
          className="mb-8 p-5 rounded-2xl border"
          style={{ backgroundColor: 'var(--surface-inset)', borderColor: 'var(--surface-border)' }}
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] mb-2" style={subtle}>
            Summary
          </p>
          <p className="leading-relaxed text-[15px] text-white">{result.professional_summary}</p>
        </div>
      )}

      <div className="mb-8">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] mb-4" style={subtle}>
          Skills
        </h3>
        {skills.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, index) => (
              <span
                key={index}
                className="px-3 py-1.5 rounded-lg text-sm font-medium border text-white transition-colors hover:border-teal-400/50"
                style={{ backgroundColor: 'var(--surface-inset)', borderColor: 'var(--surface-border)' }}
              >
                {skill}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm italic" style={muted}>
            No skills extracted. Add a valid API key and ensure the resume has readable text.
          </p>
        )}
      </div>

      <div className="mb-8">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] mb-4 flex items-center gap-2" style={subtle}>
          <Briefcase className="h-3.5 w-3.5" />
          Experience
        </h3>
        <div className="space-y-5">
          {result.experience?.length > 0 ? (
            result.experience.map((exp, i) => (
              <div
                key={i}
                className="relative pl-5 border-l-2 transition-colors"
                style={{ borderColor: '#52525b' }}
              >
                <div
                  className="absolute w-2 h-2 rounded-full -left-[5px] top-2 ring-4 ring-[#2f3344]"
                  style={{ backgroundColor: 'var(--readable-accent-strong)' }}
                />
                <h4 className="font-semibold text-white">{exp.title}</h4>
                <p className="text-sm font-medium mt-0.5" style={accent}>
                  {exp.company}
                  <span className="mx-2" style={subtle}>
                    ·
                  </span>
                  <span className="font-normal" style={muted}>
                    {exp.duration}
                  </span>
                </p>
                {exp.description && (
                  <p className="text-sm mt-2 leading-relaxed" style={muted}>
                    {exp.description}
                  </p>
                )}
              </div>
            ))
          ) : (
            <p className="text-sm italic" style={muted}>
              No roles detected in this file.
            </p>
          )}
        </div>
      </div>

      <div>
        <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] mb-4 flex items-center gap-2" style={subtle}>
          <GraduationCap className="h-3.5 w-3.5" />
          Education
        </h3>
        <div className="space-y-3">
          {result.education?.length > 0 ? (
            result.education.map((edu, i) => (
              <div
                key={i}
                className="p-4 rounded-xl border transition-colors"
                style={{ backgroundColor: 'var(--surface-inset)', borderColor: 'var(--surface-border)' }}
              >
                <h4 className="font-semibold text-white">{edu.degree}</h4>
                <p className="text-sm mt-1" style={muted}>
                  {edu.institution}
                  <span className="mx-2" style={subtle}>
                    ·
                  </span>
                  {edu.year}
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm italic" style={muted}>
              No education entries found.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
