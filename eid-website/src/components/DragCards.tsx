import { useState, useCallback, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import Cards from './Cards'
import EnvelopeOpenBack from '../assets/OpenBackEnvelope.png'
import EnvelopeClosedBack from '../assets/ClosedBackEnvelope.png'
import EnvelopeFlaps from '../assets/FrontFlaps.png'
import TopFlap from '../assets/TopFlap.png'
import SealFront from '../assets/SealFront.png'
import SealBack from '../assets/SealBack.png'

interface Friend {
  name: string
  note: string
  photos: string[]
}

interface Props {
  friend: Friend
}

const ENVELOPE_IMAGE_COUNT = 3 // ClosedBack + Flaps + TopFlap

// ─── Tutorial Overlay ────────────────────────────────────────────────────────

const TutorialStep = ({ text }: { text: string }) => (
  <div className="flex items-start gap-3">
    <span className="text-white/50 text-xs leading-none mt-1 shrink-0">✦</span>
    <p
      className="text-white/85 text-sm leading-snug text-left"
      style={{ fontFamily: "'Archivo', sans-serif" }}
    >
      {text}
    </p>
  </div>
)

const TutorialOverlay = ({ onClose }: { onClose: () => void }) => (
  <div
    className="fixed inset-0 z-[999] flex items-center justify-center px-6"
    style={{ background: 'rgba(80, 130, 165, 0.55)', backdropFilter: 'blur(6px)' }}
  >
    <div
      className="bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl p-6 w-full max-w-sm shadow-xl flex flex-col gap-5 relative"
      style={{ animation: 'overlayIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) both' }}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white/50 hover:text-white/90 transition-colors leading-none"
        style={{ fontFamily: "'Archivo', sans-serif" }}
      >
        ✕
      </button>

      {/* Header */}
      <div className="flex flex-col items-center gap-1 text-center">
        <span className="text-3xl">✉️</span>
        <h2
          className="text-white text-xl font-bold tracking-wide drop-shadow"
          style={{ fontFamily: "'Noto Serif Display', serif", fontWeight: 700 }}
        >
          Instructions
        </h2>
        <p
          className="text-white/60 text-xs uppercase tracking-widest"
          style={{ fontFamily: "'Archivo', sans-serif" }}
        >
          Your Eid envelope awaits
        </p>
      </div>

      <div className="border-t border-white/20" />

      <div className="flex flex-col gap-4">
        <TutorialStep text="Tap the seal to open/close your envelope." />
        <TutorialStep text="Drag the cards around freely." />
        <TutorialStep text="Tap a card to flip it." />
        <TutorialStep text="Double-tap to send it to the back." />
        <TutorialStep text="Hit Download to save a card to your camera roll." />
        <TutorialStep text="Share it on your story and tag me!" />
      </div>
    </div>

    <style>{`
      @keyframes overlayIn {
        from { opacity: 0; transform: scale(0.92) translateY(12px); }
        to   { opacity: 1; transform: scale(1)    translateY(0);     }
      }
    `}</style>
  </div>
)

// ─── Download Button ──────────────────────────────────────────────────────────

const DownloadButton = ({ photos }: { photos: string[] }) => {
  const [downloading, setDownloading] = useState(false)

  const handleDownload = async () => {
    if (downloading) return
    setDownloading(true)

    try {
      const src = photos[2]
      const response = await fetch(src)
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'eid-card.jpg'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch {
      window.open(photos[2], '_blank')
    } finally {
      setTimeout(() => setDownloading(false), 1500)
    }
  }

  return (
    <button
      onClick={handleDownload}
      title="Download"
      className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30 text-white text-xs font-semibold rounded-xl px-3 py-2 shadow transition-all active:scale-95"
      style={{ fontFamily: "'Archivo', sans-serif", fontWeight: 700 }}
    >
      {downloading ? (
        <>
          <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" strokeLinecap="round" />
          </svg>
          Saving…
        </>
      ) : (
        <>
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v13M7 11l5 5 5-5" />
          <path d="M5 20h14" />
        </svg>
        Download
        </>
      )}
    </button>
  )
}

// ─── Info Button ─────────────────────────────────────────────────────────────

const InfoButton = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    title="Instructions"
    className="flex items-center justify-center w-8 h-8 bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30 text-white rounded-xl shadow transition-all active:scale-95"
    style={{ fontFamily: "'Archivo', sans-serif", fontWeight: 700, fontSize: '0.85rem' }}
  >
    ?
  </button>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const DragCards = ({ friend }: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const loadedCount = useRef(0)
  const [ready, setReady] = useState(false)

  const location = useLocation()
  const [showTutorial, setShowTutorial] = useState(
    () => !!(location.state as { fromHome?: boolean } | null)?.fromHome
  )

  const onImageLoad = useCallback(() => {
    loadedCount.current += 1
    if (loadedCount.current >= ENVELOPE_IMAGE_COUNT) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setReady(true)
        })
      })
    }
  }, [])

  return (
    <section className='flex items-center justify-center relative min-h-screen w-screen place-content-center overflow-hidden bg-[#82A9C4]'>

      {showTutorial && <TutorialOverlay onClose={() => setShowTutorial(false)} />}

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

      {/* Top-right HUD */}
      <div className="absolute top-4 right-4 z-[200] flex items-center gap-2">
        <DownloadButton photos={friend.photos} />
        <InfoButton onClick={() => setShowTutorial(true)} />
      </div>

      <div className='relative flex items-center justify-center min-h-screen w-screen'>
        {/*
          Container:
            mobile  — w-96 h-[30rem]  (was w-80 h-100 ≈ 320×400px, now ≈ 384×480px)
            desktop — unchanged md:w-150 md:h-200
        */}
        <div className='relative flex items-end justify-center w-96 h-[30rem] md:w-150 md:h-200'>

          {/* --- OPEN STATE --- */}
          <div className={isOpen ? 'contents' : 'hidden'}>
            {/*
              Seal: mobile w-20 (was w-15), md unchanged
            */}
            <img src={SealBack} onClick={() => setIsOpen(p => !p)} alt="seal back"
              className='absolute w-20 md:w-30 -top-6 md:top-0 left-1/2 -translate-x-1/2 z-1' />
            <img src={EnvelopeOpenBack} alt=""
              className='absolute w-96 md:w-150 object-cover opacity-90 z-2'
              style={{ filter: 'brightness(1)' }} />
            <img src={EnvelopeFlaps} alt=""
              className='absolute w-96 md:w-150 object-cover z-50 pointer-events-none opacity-95'
              style={{ filter: 'brightness(1.1) saturate(0.5)' }} />
          </div>

          {/* --- CLOSED STATE --- */}
          <div className={!isOpen ? 'contents' : 'hidden'}>
            <img
              src={EnvelopeClosedBack}
              alt=""
              fetchPriority="high"
              onLoad={onImageLoad}
              className='absolute w-96 md:w-150 object-cover opacity-90'
              style={{ filter: 'brightness(1)' }}
            />
            {/*
              Lower flap strip:
                mobile  — h-64  (was h-58 ≈ 232px, now 256px — proportional to the taller container)
                desktop — unchanged md:h-108
            */}
            <div className='flex items-end justify-between absolute w-96 md:w-150 bottom-0 h-64 md:h-108'>
              <img
                src={EnvelopeFlaps}
                alt="envelope flap"
                onLoad={onImageLoad}
                className='absolute w-96 md:w-150 object-cover z-50 pointer-events-none opacity-95'
                style={{ filter: 'brightness(1.1) saturate(0.5)' }}
              />
              <div className='absolute -top-5 md:top-0 w-96 md:w-150 z-101'>
                <img
                  src={TopFlap}
                  alt="top flap"
                  onLoad={onImageLoad}
                  className='w-full object-cover opacity-95 pointer-events-none'
                  style={{ filter: 'brightness(1.4) saturate(0.2)' }}
                />
                {/* Seal: mobile w-20 (was w-15), md unchanged */}
                <img src={SealFront} onClick={() => setIsOpen(p => !p)} alt="seal"
                  className='absolute w-20 md:w-30 bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 pointer-events-auto' />
              </div>
            </div>
          </div>

          {/* Cards */}
          <div className={`absolute inset-0 transition-opacity duration-300 ${ready ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            {ready && <Cards isOpen={isOpen} friend={friend} />}
          </div>

        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.15; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.2); }
        }
      `}</style>
    </section>
  )
}

export default DragCards
