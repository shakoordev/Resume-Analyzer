import { useState, useRef } from 'react'
import { uploadResume } from '../services/api'
import { FileText, X, Upload, Zap, ShieldCheck } from 'lucide-react'
import ProfileDashboard from '../components/ProfileDashboard'
import JobListings from '../components/JobListings'
import RecommendationsPanel from '../components/RecommendationsPanel'
import InsightsShowcase from '../components/InsightsShowcase'
import { formatAxiosError } from '../utils/formatApiError'

const MAX_MB = 15

export default function AnalyzerPage() {
  const [file, setFile] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [jobs, setJobs] = useState([])
  const [error, setError] = useState(null)

  const fileInputRef = useRef(null)

  const handleBrowseClick = () => fileInputRef.current?.click()

  const pickFile = (f) => {
    if (!f) return
    const ext = f.name.split('.').pop()?.toLowerCase()
    const ok = ['pdf', 'docx', 'doc'].includes(ext || '')
    if (!ok) {
      setError('Please use a PDF or Word document (.pdf, .docx, .doc).')
      return
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      setError(`File is too large. Maximum size is ${MAX_MB} MB.`)
      return
    }
    setFile(f)
    setError(null)
  }

  const handleFileChange = (e) => pickFile(e.target.files?.[0])

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    pickFile(e.dataTransfer.files?.[0])
  }

  const handleAnalyze = async () => {
    if (!file) {
      setError('Select a resume file to continue.')
      return
    }

    setIsLoading(true)
    setError(null)
    setResult(null)
    setJobs([])

    try {
      const data = await uploadResume(file)
      setResult(data)
      setJobs(data.matched_jobs || [])
    } catch (err) {
      console.error(err)
      setError(formatAxiosError(err))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16"
      style={{ color: 'var(--readable-fg)' }}
    >
      <header className="text-center mb-12 md:mb-14 max-w-3xl mx-auto">
        <p
          className="text-xs font-bold uppercase tracking-[0.25em] mb-4"
          style={{ color: 'var(--readable-accent-strong)' }}
        >
          AI Lab · Resume intelligence
        </p>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.15] mb-5 text-white">
          Turn your resume into a career map
        </h1>
        <p className="text-lg leading-relaxed" style={{ color: 'var(--readable-muted)' }}>
          Structured extraction with Gemini, semantic job matching, and a practical learning roadmap—built
          for demos and real feedback.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-8">
          <span
            className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full border"
            style={{
              backgroundColor: 'var(--surface-inset)',
              borderColor: 'var(--surface-border)',
              color: '#ffffff',
            }}
          >
            <Zap className="h-3.5 w-3.5 shrink-0" style={{ color: '#fcd34d' }} />
            Fast structured JSON
          </span>
          <span
            className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full border"
            style={{
              backgroundColor: 'var(--surface-inset)',
              borderColor: 'var(--surface-border)',
              color: '#ffffff',
            }}
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--readable-accent-strong)' }} />
            Validated uploads
          </span>
        </div>
      </header>

      <div className="glass-panel rounded-3xl p-6 sm:p-10 max-w-xl mx-auto mb-14">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`rounded-2xl border-2 border-dashed transition-all duration-300 ${
            isDragging
              ? 'border-teal-400 shadow-[0_0_40px_rgba(45,212,191,0.15)]'
              : 'border-zinc-500'
          }`}
          style={{
            backgroundColor: isDragging ? 'rgba(45, 212, 191, 0.08)' : 'var(--surface-inset)',
          }}
        >
          <input
            type="file"
            accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleFileChange}
            ref={fileInputRef}
            className="hidden"
          />
          {file ? (
            <div className="p-8 flex flex-col items-center text-center relative">
              <button
                type="button"
                onClick={() => setFile(null)}
                className="absolute top-4 right-4 p-2 rounded-lg bg-red-500/20 text-red-200 hover:bg-red-500/30 transition-colors border border-red-500/30"
                title="Remove"
              >
                <X className="h-4 w-4" />
              </button>
              <FileText className="h-14 w-14 mb-4" style={{ color: 'var(--readable-accent-strong)' }} strokeWidth={1.5} />
              <p className="font-semibold text-lg truncate max-w-[280px] text-white">{file.name}</p>
              <p className="text-xs mt-2 font-medium" style={{ color: 'var(--readable-muted)' }}>
                {(file.size / 1024 / 1024).toFixed(2)} MB · {file.name.split('.').pop()?.toUpperCase()}
              </p>
              <span
                className="mt-4 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border"
                style={{
                  color: 'var(--readable-accent-strong)',
                  backgroundColor: 'rgba(45, 212, 191, 0.12)',
                  borderColor: 'rgba(45, 212, 191, 0.35)',
                }}
              >
                Ready to analyze
              </span>
            </div>
          ) : (
            <div className="p-10 flex flex-col items-center text-center">
              <div
                className="rounded-2xl p-4 mb-5 border"
                style={{ backgroundColor: '#363b4d', borderColor: 'var(--surface-border)' }}
              >
                <Upload className="h-10 w-10 text-white" strokeWidth={1.5} />
              </div>
              <p className="font-semibold text-lg mb-1 text-white">Drop your resume here</p>
              <p className="text-sm mb-6" style={{ color: 'var(--readable-muted)' }}>
                PDF or Word · up to {MAX_MB} MB
              </p>
              <button
                type="button"
                onClick={handleBrowseClick}
                className="px-6 py-2.5 rounded-xl text-sm font-bold transition-colors bg-white text-zinc-900 hover:bg-zinc-100"
              >
                Browse files
              </button>
            </div>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 p-4 rounded-xl border border-red-400/40 bg-red-950/50 text-red-100 text-sm font-medium flex gap-3"
          >
            <X className="h-5 w-5 shrink-0 mt-0.5 text-red-300" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleAnalyze}
          disabled={isLoading || !file}
          className={`w-full mt-6 font-display font-bold text-base py-4 rounded-2xl flex items-center justify-center gap-2 transition-all border ${
            isLoading || !file
              ? 'cursor-not-allowed border-zinc-600'
              : 'text-white border-transparent shadow-lg hover:brightness-110 active:scale-[0.99]'
          }`}
          style={
            isLoading || !file
              ? { backgroundColor: '#3f3f46', color: '#d4d4d8' }
              : {
                  background: 'linear-gradient(90deg, #14b8a6, #0284c7)',
                  boxShadow: '0 8px 24px rgba(20, 184, 166, 0.35)',
                }
          }
        >
          {isLoading ? (
            <>
              <span className="h-5 w-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Analyzing…
            </>
          ) : (
            'Run full analysis'
          )}
        </button>
        <p className="text-center text-xs mt-4" style={{ color: 'var(--readable-muted)' }}>
          Requires API + MongoDB running locally. See <span className="text-white font-medium">RUN.md</span> in the
          project root.
        </p>
      </div>

      {result && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8 items-start pb-20">
          <div className="xl:col-span-5 space-y-6">
            <ProfileDashboard result={result} />
          </div>
          <div className="xl:col-span-7 space-y-6">
            <InsightsShowcase insights={result.insights} quickStats={result.quick_stats} />
            {jobs && jobs.length > 0 && <JobListings jobs={jobs} />}
            <RecommendationsPanel recommendations={result.recommendations} />
            {(!jobs || jobs.length === 0) && (
              <div
                className="glass-panel rounded-3xl p-6 text-sm border border-dashed"
                style={{ borderColor: 'var(--surface-border)' }}
              >
                <p className="font-semibold text-white mb-1">No vector matches yet</p>
                <p style={{ color: 'var(--readable-muted)' }}>
                  Build the FAISS index from the backend:{' '}
                  <code
                    className="text-xs px-1.5 py-0.5 rounded border font-mono"
                    style={{
                      color: 'var(--readable-accent)',
                      backgroundColor: 'var(--surface-inset)',
                      borderColor: 'var(--surface-border)',
                    }}
                  >
                    python scripts\setup_faiss.py
                  </code>
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
