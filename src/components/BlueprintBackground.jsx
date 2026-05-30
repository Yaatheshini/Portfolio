import { useEffect, useRef } from 'react'

// ── UE5 Blueprint node header / body colours ──────────────────────────────────
const T = {
  EVENT:    { header: '#9b1111', body: '#1c1c1f', exec: true  },
  FUNCTION: { header: '#1b3d6e', body: '#181c26', exec: true  },
  PURE:     { header: '#1a1a1e', body: '#131316', exec: false },
  CAST:     { header: '#5a2b0e', body: '#1e1712', exec: true  },
  // Branch / flow-control — dark neutral header matching the UE editor
  MACRO:    { header: '#2e2e32', body: '#1e1e22', exec: true  },
  // SET variable — green header
  SET:      { header: '#1a5c2d', body: '#141f18', exec: true  },
}

// UE pin colour map
const PIN = {
  exec:    '#ffffff',
  bool:    '#d0021b',
  int:     '#84d0e0',
  float:   '#74c26d',
  object:  '#1b6bc0',
  vector:  '#ffe033',
  rotator: '#9aeeff',
  string:  '#e04090',
  name:    '#c8a0e0',
  struct:  '#00b4e3',
  wildcard:'#808080',
}

// ── Ghost nodes ────────────────────────────────────────────────────────────────
// xf/yf = position as fraction of canvas size  w = pixel width
const NODES = [
  // ── Top row ────────────────────────────────────────────────────────────────
  {
    id: 0, xf: 0.02, yf: 0.06, w: 215,
    title: 'Event BeginPlay', subtitle: '',
    type: 'EVENT',
    ins: [],
    outs: [{ label: '', kind: 'exec' }],
  },
  {
    id: 1, xf: 0.23, yf: 0.04, w: 255,
    title: 'Get Player Character', subtitle: 'Gameplay Statics',
    type: 'PURE',
    ins:  [{ label: 'Player Index', kind: 'int' }],
    outs: [{ label: 'Return Value', kind: 'object' }],
  },
  {
    id: 2, xf: 0.50, yf: 0.06, w: 260,
    title: 'Cast To AMyCharacter', subtitle: '',
    type: 'CAST',
    ins:  [{ label: '', kind: 'exec' }, { label: 'Object', kind: 'object' }],
    outs: [{ label: '', kind: 'exec' }, { label: 'Cast Failed', kind: 'exec' }, { label: 'As AMyCharacter', kind: 'object' }],
  },
  {
    id: 3, xf: 0.80, yf: 0.05, w: 235,
    title: 'SET', subtitle: 'Stamina',
    type: 'SET',
    ins:  [{ label: '', kind: 'exec' }, { label: 'Target', kind: 'object' }, { label: 'Stamina', kind: 'float' }],
    outs: [{ label: '', kind: 'exec' }, { label: 'Stamina', kind: 'float' }],
  },

  // ── Middle row ─────────────────────────────────────────────────────────────
  {
    id: 4, xf: 0.03, yf: 0.42, w: 220,
    title: 'Event Tick', subtitle: '',
    type: 'EVENT',
    ins:  [],
    outs: [{ label: '', kind: 'exec' }, { label: 'Delta Seconds', kind: 'float' }],
  },
  {
    id: 5, xf: 0.24, yf: 0.38, w: 220,
    title: 'Branch', subtitle: '',
    type: 'MACRO',
    ins:  [{ label: '', kind: 'exec' }, { label: 'Condition', kind: 'bool' }],
    outs: [{ label: 'True', kind: 'exec' }, { label: 'False', kind: 'exec' }],
  },
  {
    id: 6, xf: 0.50, yf: 0.38, w: 235,
    title: 'SET', subtitle: 'Health',
    type: 'SET',
    ins:  [{ label: '', kind: 'exec' }, { label: 'Target', kind: 'object' }, { label: 'Health', kind: 'float' }],
    outs: [{ label: '', kind: 'exec' }, { label: 'Health', kind: 'float' }],
  },
  {
    id: 7, xf: 0.79, yf: 0.40, w: 215,
    title: '>=', subtitle: 'Math Library',
    type: 'PURE',
    ins:  [{ label: 'A', kind: 'float' }, { label: 'B', kind: 'float' }],
    outs: [{ label: 'Return Value', kind: 'bool' }],
  },

  // ── Lower row ──────────────────────────────────────────────────────────────
  {
    id: 8, xf: 0.03, yf: 0.72, w: 250,
    title: 'Custom Event', subtitle: 'On Server RPC',
    type: 'EVENT',
    ins:  [],
    outs: [{ label: '', kind: 'exec' }, { label: 'Params', kind: 'struct' }],
  },
  {
    id: 9, xf: 0.28, yf: 0.70, w: 220,
    title: 'Branch', subtitle: '',
    type: 'MACRO',
    ins:  [{ label: '', kind: 'exec' }, { label: 'Condition', kind: 'bool' }],
    outs: [{ label: 'True', kind: 'exec' }, { label: 'False', kind: 'exec' }],
  },
  {
    id: 10, xf: 0.55, yf: 0.68, w: 245,
    title: 'Get Velocity', subtitle: 'Actor',
    type: 'PURE',
    ins:  [{ label: 'Target', kind: 'object' }],
    outs: [{ label: 'Return Value', kind: 'vector' }],
  },
  {
    id: 11, xf: 0.80, yf: 0.72, w: 215,
    title: '>=', subtitle: 'Math Library',
    type: 'PURE',
    ins:  [{ label: 'A', kind: 'float' }, { label: 'B', kind: 'float' }],
    outs: [{ label: 'Return Value', kind: 'bool' }],
  },
]

// [fromNodeId, outPinIdx, toNodeId, inPinIdx]
const WIRES = [
  [0, 0,  2, 0],   // BeginPlay → Cast exec
  [1, 0,  2, 1],   // GetPlayerChar → Cast object
  [2, 0,  3, 0],   // Cast success → SET Stamina exec
  [2, 2,  3, 1],   // Cast result → SET Stamina target
  [4, 0,  5, 0],   // Tick → Branch exec
  [4, 1,  7, 0],   // DeltaSeconds → >= A
  [5, 0,  6, 0],   // Branch True → SET Health exec
  [5, 1,  9, 0],   // Branch False → Branch2 exec
  [7, 0,  5, 1],   // >= result → Branch condition
  [8, 0,  9, 0],   // Custom Event → Branch2 exec
  [10, 0, 11, 0],  // GetVelocity → >= A
  [9, 0,  6, 0],   // Branch2 True → SET Health
  [3, 0,  6, 0],   // SET Stamina out → SET Health
]

// ── Layout constants ───────────────────────────────────────────────────────────
const HDR_H       = 30
const PIN_H       = 22
const BODY_PAD_TOP = 6
const BODY_PAD_BOT = 8
const EXEC_W      = 10
const EXEC_H      = 14
const PIN_R       = 5
const PIN_X       = 16

function nodeBodyH(n) {
  return BODY_PAD_TOP + Math.max(n.ins.length, n.outs.length) * PIN_H + BODY_PAD_BOT
}
function nodeH(n) { return HDR_H + nodeBodyH(n) }

function outPinPos(n, idx, cw, ch) {
  return { x: n.xf * cw + n.w, y: n.yf * ch + HDR_H + BODY_PAD_TOP + idx * PIN_H + PIN_H / 2 }
}
function inPinPos(n, idx, cw, ch) {
  return { x: n.xf * cw, y: n.yf * ch + HDR_H + BODY_PAD_TOP + idx * PIN_H + PIN_H / 2 }
}
function bezierPt(t, p0, cp1, cp2, p1) {
  const u = 1 - t
  return {
    x: u*u*u*p0.x + 3*u*u*t*cp1.x + 3*u*t*t*cp2.x + t*t*t*p1.x,
    y: u*u*u*p0.y + 3*u*u*t*cp1.y + 3*u*t*t*cp2.y + t*t*t*p1.y,
  }
}

// ── Exec pin — UE pentagon arrow ───────────────────────────────────────────────
function drawExecPin(ctx, cx, cy) {
  const hw = EXEC_W / 2, hh = EXEC_H / 2
  ctx.beginPath()
  ctx.moveTo(cx - hw, cy - hh)
  ctx.lineTo(cx,      cy - hh + 2)
  ctx.lineTo(cx + hw, cy)
  ctx.lineTo(cx,      cy + hh - 2)
  ctx.lineTo(cx - hw, cy + hh)
  ctx.closePath()
}

export default function BlueprintBackground() {
  const canvasRef = useRef(null)
  const pulses = useRef(
    WIRES.map(() => ({ t: Math.random(), speed: 0.0005 + Math.random() * 0.0006 }))
  )
  const rafRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const resize = () => {
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    // ── Dot grid ───────────────────────────────────────────────────────────────
    const drawGrid = (cw, ch) => {
      const MINOR = 20, MAJOR = 100
      ctx.fillStyle = 'rgba(20,50,120,0.04)'
      ctx.fillRect(0, 0, cw, ch)
      ctx.fillStyle = 'rgba(80,160,255,0.18)'
      for (let x = 0; x < cw; x += MAJOR)
        for (let y = 0; y < ch; y += MAJOR) {
          ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill()
        }
      ctx.fillStyle = 'rgba(60,120,200,0.07)'
      for (let x = 0; x < cw; x += MINOR)
        for (let y = 0; y < ch; y += MINOR) {
          if (x % MAJOR === 0 && y % MAJOR === 0) continue
          ctx.beginPath(); ctx.arc(x, y, 0.9, 0, Math.PI * 2); ctx.fill()
        }
    }

    // ── Draw a node ────────────────────────────────────────────────────────────
    const drawNode = (n, cw, ch, alpha = 0.11) => {
      const x = n.xf * cw, y = n.yf * ch
      const w = n.w, h = nodeH(n)
      const typ = T[n.type]
      const r = 6

      ctx.save()
      ctx.globalAlpha = alpha

      // Shadow
      ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 14
      ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 5

      // Body
      ctx.fillStyle = typ.body
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'
      ctx.lineWidth = 1
      ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill()
      ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0
      ctx.stroke()

      // Header
      ctx.fillStyle = typ.header
      ctx.beginPath(); ctx.roundRect(x, y, w, HDR_H, [r, r, 0, 0]); ctx.fill()

      // Header top highlight
      ctx.globalAlpha = alpha * 2.2
      ctx.strokeStyle = 'rgba(255,255,255,0.30)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x + r, y + 0.5); ctx.lineTo(x + w - r, y + 0.5)
      ctx.stroke()

      // Exec ▶ icon in header
      if (typ.exec) {
        ctx.globalAlpha = alpha * 2.8
        ctx.fillStyle = '#ffffff'
        ctx.font = 'bold 10px monospace'
        ctx.fillText('▶', x + 9, y + HDR_H / 2 + 4)
      }

      // Title
      ctx.globalAlpha = alpha * 3.5
      ctx.fillStyle = '#ffffff'
      ctx.font = `bold 12px -apple-system, "Segoe UI", sans-serif`
      ctx.fillText(n.title, typ.exec ? x + 26 : x + 12, y + HDR_H / 2 + 4)

      // Subtitle (right-aligned, dimmer)
      if (n.subtitle) {
        ctx.globalAlpha = alpha * 1.8
        ctx.fillStyle = 'rgba(255,255,255,0.50)'
        ctx.font = '9px -apple-system, "Segoe UI", sans-serif'
        const sw = ctx.measureText(n.subtitle).width
        ctx.fillText(n.subtitle, x + w - sw - 9, y + HDR_H / 2 + 4)
      }

      // Header divider
      ctx.globalAlpha = alpha * 0.8
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x, y + HDR_H); ctx.lineTo(x + w, y + HDR_H)
      ctx.stroke()

      // Pins
      const drawPin = (pin, py, isInput) => {
        const isExec   = pin.kind === 'exec'
        const col      = PIN[pin.kind] || '#808080'
        const edgeX    = isInput ? x : x + w
        const pinCx    = edgeX + (isInput ? PIN_X / 2 : -PIN_X / 2)

        ctx.globalAlpha = alpha * 2.6
        ctx.fillStyle   = col
        ctx.strokeStyle = 'rgba(0,0,0,0.7)'
        ctx.lineWidth   = 1.2

        if (isExec) {
          drawExecPin(ctx, pinCx, py)
          ctx.fill(); ctx.stroke()
        } else {
          ctx.beginPath()
          ctx.arc(pinCx, py, PIN_R, 0, Math.PI * 2)
          ctx.fill(); ctx.stroke()
        }

        if (pin.label) {
          ctx.globalAlpha = alpha * 2.0
          ctx.fillStyle = '#c8cdd6'
          ctx.font = '10px -apple-system, "Segoe UI", sans-serif'
          if (isInput) {
            ctx.fillText(pin.label, x + PIN_X + 6, py + 4)
          } else {
            const lw = ctx.measureText(pin.label).width
            ctx.fillText(pin.label, x + w - PIN_X - 8 - lw, py + 4)
          }
        }
      }

      n.ins.forEach((pin, i)  => drawPin(pin, y + HDR_H + BODY_PAD_TOP + i * PIN_H + PIN_H / 2, true))
      n.outs.forEach((pin, i) => drawPin(pin, y + HDR_H + BODY_PAD_TOP + i * PIN_H + PIN_H / 2, false))

      ctx.restore()
    }

    // ── Wire helpers ───────────────────────────────────────────────────────────
    const getWirePoints = (wire, cw, ch) => {
      const [fn, fo, tn, ti] = wire
      const from = outPinPos(NODES[fn], fo, cw, ch)
      const to   = inPinPos (NODES[tn], ti, cw, ch)
      const span = Math.max(Math.abs(to.x - from.x) * 0.55, 40)
      return { from, to, cp1: { x: from.x + span, y: from.y }, cp2: { x: to.x - span, y: to.y } }
    }

    const drawWire = (wire, cw, ch) => {
      const { from, to, cp1, cp2 } = getWirePoints(wire, cw, ch)
      const outPin = NODES[wire[0]].outs[wire[1]]
      const isExec = outPin?.kind === 'exec'
      const col    = PIN[outPin?.kind] ?? '#808080'
      ctx.save()
      ctx.globalAlpha = isExec ? 0.13 : 0.10
      ctx.strokeStyle = isExec ? '#ffffff' : col
      ctx.lineWidth   = isExec ? 2.5 : 1.8
      ctx.setLineDash([])
      ctx.beginPath()
      ctx.moveTo(from.x, from.y)
      ctx.bezierCurveTo(cp1.x, cp1.y, cp2.x, cp2.y, to.x, to.y)
      ctx.stroke()
      ctx.restore()
    }

    const drawPulse = (wire, t, cw, ch) => {
      const { from, to, cp1, cp2 } = getWirePoints(wire, cw, ch)
      const pos    = bezierPt(t, from, cp1, cp2, to)
      const outPin = NODES[wire[0]].outs[wire[1]]
      const isExec = outPin?.kind === 'exec'
      const col    = PIN[outPin?.kind] ?? '#808080'
      ctx.save()
      ctx.globalAlpha = 0.14
      ctx.fillStyle   = isExec ? '#ffffff' : col
      ctx.beginPath(); ctx.arc(pos.x, pos.y, isExec ? 8 : 6, 0, Math.PI * 2); ctx.fill()
      ctx.globalAlpha = 0.55
      ctx.beginPath(); ctx.arc(pos.x, pos.y, isExec ? 3.5 : 2.5, 0, Math.PI * 2); ctx.fill()
      ctx.restore()
    }

    // ── Render loop ────────────────────────────────────────────────────────────
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const cw = canvas.width, ch = canvas.height
      drawGrid(cw, ch)
      NODES.forEach(n => drawNode(n, cw, ch, 0.11))
      WIRES.forEach(w => drawWire(w, cw, ch))
      WIRES.forEach((w, i) => {
        const p = pulses.current[i]
        p.t = (p.t + p.speed) % 1
        drawPulse(w, p.t, cw, ch)
      })
      rafRef.current = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', filter: 'blur(0.8px)', opacity: 0.9 }}
    />
  )
}
