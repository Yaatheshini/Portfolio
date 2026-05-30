import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import BlueprintBackground from '../components/BlueprintBackground'
import { unlockJourney2 } from '../data/journey'

export const DEMO_VIDEO_SRC = '/demo.mov'
const UNLOCK_AT = 0.15

function fitVideoSize(videoW, videoH, padX, padY) {
  if (!videoW || !videoH) return null
  const maxW = window.innerWidth - padX * 2
  const maxH = window.innerHeight - padY * 2
  const aspect = videoW / videoH
  let w = maxW
  let h = w / aspect
  if (h > maxH) {
    h = maxH
    w = h * aspect
  }
  return { width: Math.round(w), height: Math.round(h) }
}

export default function VideoPage() {
  const videoRef = useRef(null)
  const unlockFired = useRef(false)
  const [size, setSize] = useState(null)

  const updateSize = useCallback(() => {
    const v = videoRef.current
    if (!v?.videoWidth) return
    setSize(fitVideoSize(v.videoWidth, v.videoHeight, 96, 96))
  }, [])

  useEffect(() => {
    window.addEventListener('resize', updateSize)
    return () => window.removeEventListener('resize', updateSize)
  }, [updateSize])

  const onLoadedMetadata = () => updateSize()

  const onTimeUpdate = () => {
    const v = videoRef.current
    if (!v || unlockFired.current || !Number.isFinite(v.duration) || v.duration <= 0) return
    if (v.currentTime >= v.duration * UNLOCK_AT) {
      unlockFired.current = true
      unlockJourney2()
    }
  }

  return (
    <div style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden', background: '#050c1a' }}>
      <BlueprintBackground />

      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse 90% 90% at 50% 50%, rgba(10,30,80,0.18) 0%, rgba(5,12,26,0.55) 100%)',
        }}
      />

      <Link
        to="/"
        style={{
          position: 'fixed',
          top: 16,
          left: 16,
          zIndex: 30,
          fontFamily: 'monospace',
          fontSize: 12,
          fontWeight: 700,
          color: '#e0f2fe',
          textDecoration: 'none',
          letterSpacing: '0.12em',
          background: 'rgba(8,20,45,0.95)',
          padding: '10px 16px',
          borderRadius: 4,
          border: '1.5px solid rgba(56,189,248,0.75)',
          boxShadow: '0 0 24px rgba(56,189,248,0.35), inset 0 0 16px rgba(56,189,248,0.1)',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.color = '#ffffff'
          e.currentTarget.style.borderColor = '#38bdf8'
          e.currentTarget.style.boxShadow = '0 0 32px rgba(56,189,248,0.5), inset 0 0 20px rgba(56,189,248,0.15)'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.color = '#e0f2fe'
          e.currentTarget.style.borderColor = 'rgba(56,189,248,0.75)'
          e.currentTarget.style.boxShadow = '0 0 24px rgba(56,189,248,0.35), inset 0 0 16px rgba(56,189,248,0.1)'
        }}
      >
        ← BACK TO PORTFOLIO
      </Link>

      <main
        style={{
          position: 'relative',
          zIndex: 10,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '72px 96px 48px',
          boxSizing: 'border-box',
        }}
      >
        <video
          ref={videoRef}
          src={DEMO_VIDEO_SRC}
          controls
          playsInline
          preload="metadata"
          onLoadedMetadata={onLoadedMetadata}
          onTimeUpdate={onTimeUpdate}
          style={{
            display: 'block',
            width: size ? size.width : undefined,
            height: size ? size.height : undefined,
            maxWidth: 'calc(100vw - 192px)',
            maxHeight: 'calc(100vh - 120px)',
            borderRadius: 6,
            border: '1px solid rgba(56,189,248,0.4)',
            boxShadow: '0 0 48px rgba(0,0,0,0.35), 0 0 24px rgba(56,189,248,0.1)',
          }}
        />
      </main>
    </div>
  )
}
