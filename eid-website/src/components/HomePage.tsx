import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const HomePage = () => {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [shake, setShake] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = () => {
    const trimmed = code.trim()
    if (trimmed) {
      navigate(`/${trimmed}`, { state: { fromHome: true } })
    } else {
      setError('Please enter your code 🌙')
      setShake(true)
      setTimeout(() => setShake(false), 600)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit()
  }

  return (
    <section className="min-h-screen w-screen flex items-center justify-center bg-[#82A9C4] overflow-hidden relative">
      {/* Decorative stars */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(18)].map((_, i) => (
          <div
            key={i}
            className="absolute text-white/60 select-none"
            style={{
              fontSize: `${Math.random() * 14 + 8}px`,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animation: `pulse ${2 + Math.random() * 3}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 3}s`,
            }}
          >
            ✦
          </div>
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center gap-6 px-6 text-center max-w-sm w-full">
        {/* Crescent + Star */}
        <div className="text-5xl mb-1 drop-shadow-lg text-white">☾</div>

        {/* Title */}
        <div>
          <h1
            className="text-5xl text-white font-bold tracking-wide drop-shadow"
            style={{ fontFamily: "'Noto Serif Display', serif", fontWeight: 700 }}
          >
            Eid Mubarak
          </h1>
        </div>

        {/* Input card */}
        <div
          className={`bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl p-6 w-full shadow-xl flex flex-col gap-4 ${shake ? 'animate-shake' : ''}`}
        >
          <label
            className="text-white/90 text-xs font-semibold uppercase tracking-widest"
            style={{ fontFamily: "'Archivo', sans-serif" }}
          >
            Enter your unique code
          </label>
          <input
            type="text"
            value={code}
            onChange={(e) => { setCode(e.target.value); setError('') }}
            onKeyDown={handleKeyDown}
            placeholder="e.g. cd19c879-3462-..."
            className="w-full bg-white/30 text-white placeholder-white/40 border border-white/30 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-white/60 transition"
            style={{ fontFamily: 'monospace' }}
            spellCheck={false}
          />
          {error && (
            <p className="text-red-200 text-xs -mt-1" style={{ fontFamily: "'Noto Serif Display', serif", fontStyle: 'italic' }}>
              {error}
            </p>
          )}
          <button
            onClick={handleSubmit}
            className="w-full bg-white/90 hover:bg-white text-[#4a7c9e] font-semibold rounded-xl py-3 text-sm transition-all active:scale-95 shadow"
            style={{ fontFamily: "'Archivo', sans-serif", fontWeight: 700 }}
          >
            Eidi Veidi
          </button>
        </div>

        <p className="text-white/60 text-sm" style={{ fontFamily: "'Archivo', sans-serif" }}>
          Enter "stranger" if you don't have a code
        </p>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.15; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.2); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-5px); }
          80% { transform: translateX(5px); }
        }
        .animate-shake { animation: shake 0.5s ease-in-out; }
      `}</style>
    </section>
  )
}

export default HomePage
