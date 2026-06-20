import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import AnalyzerPage from './pages/AnalyzerPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import { AuthProvider } from './context/AuthContext'

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen app-surface text-zinc-100 flex flex-col font-sans selection:bg-teal-500/40 selection:text-white relative overflow-x-hidden">
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
          <div className="absolute -top-24 -left-20 h-[420px] w-[420px] rounded-full bg-teal-500/20 blur-[100px] animate-blob" />
          <div className="absolute top-1/3 -right-24 h-[380px] w-[380px] rounded-full bg-violet-600/15 blur-[110px] animate-blob animation-delay-2000" />
          <div className="absolute bottom-0 left-1/4 h-[360px] w-[360px] rounded-full bg-sky-500/12 blur-[100px] animate-blob animation-delay-4000" />
          {/* Light vignette only — heavy overlay was washing out foreground text */}
          <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/25 via-transparent to-zinc-950/35" />
        </div>

        <Navbar />
        <main className="relative z-20 flex flex-1 flex-col w-full">
          <Routes>
            <Route path="/" element={<AnalyzerPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
          </Routes>
        </main>
      </div>
    </AuthProvider>
  )
}

export default App
