import { useEffect, useRef, useState } from 'react'

const CURSOR_DEFAULT = '/assets/cursor1.png'
const CURSOR_HOVER = '/assets/cursor2.png'
const HOTSPOT_X = 0
const HOTSPOT_Y = 0
const CURSOR_SIZE = 32

const CLICKABLE_SELECTOR = [
  'a[href]',
  'button:not(:disabled)',
  'input:not(:disabled)',
  'textarea:not(:disabled)',
  'select:not(:disabled)',
  'label',
  'summary',
  '[role="button"]',
  '[role="link"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

function isClickableTarget(target) {
  if (!(target instanceof Element)) return false
  if (target.closest('[data-cursor="default"]')) return false
  return !!target.closest(CLICKABLE_SELECTOR)
}

export default function GameCursor() {
  const ref = useRef(null)
  const pos = useRef({ x: -100, y: -100 })
  const [hovering, setHovering] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined

    const paint = () => {
      el.style.transform = `translate3d(${pos.current.x - HOTSPOT_X}px, ${pos.current.y - HOTSPOT_Y}px, 0)`
    }

    const onPointerMove = e => {
      pos.current = { x: e.clientX, y: e.clientY }
      const under = document.elementFromPoint(e.clientX, e.clientY)
      setHovering(isClickableTarget(under))
      paint()
    }

    document.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerrawupdate', onPointerMove, { passive: true })

    return () => {
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerrawupdate', onPointerMove)
    }
  }, [])

  return (
    <img
      ref={ref}
      src={hovering ? CURSOR_HOVER : CURSOR_DEFAULT}
      alt=""
      aria-hidden="true"
      draggable={false}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: CURSOR_SIZE,
        height: CURSOR_SIZE,
        pointerEvents: 'none',
        zIndex: 99999,
        imageRendering: 'pixelated',
        willChange: 'transform',
      }}
    />
  )
}
