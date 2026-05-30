import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion'
import BlueprintBackground from '../components/BlueprintBackground'

// ─── Data ─────────────────────────────────────────────────────────────────────

const EXPERIENCE = [
  {
    role: 'Gameplay Programming Intern',
    org: 'Inflexion Games',
    logo: '/assets/inflexion.png',
    location: 'Edmonton, CA',
    duration: 'May 2026 — Present',
    status: 'ACTIVE',
    nodeType: 'Event BeginPlay',
    nodeColor: '#c0392b',
    inputs: ['▶ Exec', 'World Context'],
    outputs: ['▶ Then', 'Player Ref'],
    tags: ['Unreal Engine 4/5', 'C++', 'Multiplayer', 'Perforce P4V', 'Unreal Game sync UGS', 'Jira'],
    bullets: [
      'Debug and resolve gameplay issues in UE5 across client-server multiplayer systems',
      'Fix network replication via RPC debugging and server-authoritative validation — reducing desync during internal playtests',
      'Collaborate using Agile with Perforce P4V for version control and Jira for sprint tracking',
    ],
  },
  {
    role: 'VR Game Developer Intern',
    org: 'VRCave',
    logo: '/assets/vrcave.png',
    location: 'Edmonton, CA',
    duration: 'May 2025 — Aug 2025',
    status: 'COMPLETE',
    nodeType: 'CUSTOM EVENT',
    nodeColor: '#a83218',
    inputs: ['▶ Exec', 'VR Device Ref'],
    outputs: ['▶ On Complete', 'Experience Ref'],
    tags: ['Unreal Engine 5', 'C++', 'Meta Quest 2/3', 'HTC Vive', 'Oculus', 'VR'],
    bullets: [
      'Developed a special onboarding lobby in UE5 for 11 VR Escape Room games, implementing interactive features.',
      'Built 15+ interactive mechanics utilizing physics puzzles, spatial audio and achieving 98% crash-free rate',
      'Cross-platform VR: Meta Quest 2/3, HTC Vive, PC VR backpacks',
    ],
  },
  {
    role: 'Undergraduate Teaching Assistant',
    org: 'University of Alberta — CMPUT 301',
    logo: '/assets/uofa.jpg',
    location: 'Edmonton, CA',
    duration: 'Sept 2025 — Apr 2026',
    status: 'COMPLETE',
    nodeType: 'EVENT ENDPLAY',
    nodeColor: '#8b1a1a',
    inputs: ['▶ Exec', 'End Play Reason'],
    outputs: ['▶ Then'],
    tags: ['Software Design', 'OOP', 'Code Review', 'Mentoring'],
    bullets: [
      'Mentored 50+ CS students in debugging, modular design, and OOP across 2 semesters',
      'Graded 400+ assignments with detailed feedback on code quality and design patterns',
    ],
  },
  {
    role: 'Undergraduate Research Assistant',
    org: 'RLAI Lab — University of Alberta',
    logo: '/assets/uofa.jpg',
    location: 'Edmonton, CA',
    duration: 'May 2025 — Apr 2026',
    status: 'COMPLETE',
    nodeType: 'EVENT TICK',
    nodeColor: '#b02a14',
    inputs: ['▶ Exec'],
    outputs: ['▶ Then', 'Result Float'],
    tags: ['Reinforcement Learning', 'Python', 'Atari Environments', 'Stats'],
    bullets: [
      'Collaborated with PhD mentor Jacob Adkins under supervision of Prof. Michael Bowling',
      'Benchmark testing and performance evaluation for RL algorithms using Atari game environments',
    ],
  },
]

const EDUCATION = {
  degree: 'Bachelor of Science in Computing Science (Honors)',
  school: 'University of Alberta',
  duration: 'Sept 2022 — Aug 2026',
  courses: ['Algorithm Design & Analysis', 'Advanced Games Programming', 'Machine Learning', 'Search & Planning in AI', 'Computer Organization & Architecture', 'Operating Systems'],
  scholarships: [
    { name: 'UR2PhD Research Award', value: '$8,000 USD', year: '2025' },
    { name: 'ISSS Sci5 Scholarship', value: '$750 CAD', year: '2024' },
    { name: 'Entrance Scholarships', value: '$7,500 CAD', year: '2022' },
  ],
}


const SKILL_GROUPS = [
  {
    label: 'Multiplayer & Netcode',
    nodeType: 'FUNCTION',
    color: '#c0392b',
    items: [
      { name: 'Replication & RPC debugging', tools: ['UE5', 'C++'] },
      { name: 'Server-side gameplay validation', tools: ['UE5', 'Multiplayer'] },
      { name: 'Client-server desync resolution', tools: ['UE5', 'P4V'] },
    ],
  },
  {
    label: 'Gameplay Systems',
    nodeType: 'CUSTOM EVENT',
    color: '#a83218',
    items: [
      { name: 'ECS architecture & collision', tools: ['UE5', 'C++', 'SFML'] },
      { name: 'Sprite Animation & particle systems', tools: ['C++', 'OpenGL'] },
      { name: 'VR interaction & spatial mechanics', tools: ['UE5', 'C++', 'Meta Quest 2/3', 'HTC Vive', 'Oculus'] },
      { name: 'State machines & ability logic', tools: ['UE5', 'C++'] },
    ],
  },
  {
    label: 'Tools & Pipelines',
    nodeType: 'MACRO',
    color: '#4a9eff',
    items: [
      { name: 'Version control & code review', tools: ['Perforce', 'Git'] },
      { name: 'Agile sprint workflows', tools: ['Jira', 'UGS'] },
      { name: 'Build & platform tooling', tools: ['Xcode', 'Docker'] },
    ],
  },
  {
    label: 'Languages & Graphics',
    nodeType: 'PURE',
    color: '#52e07a',
    items: [
      { name: 'Systems & engine programming', tools: ['C++', 'C', 'Assembly'] },
      { name: 'Scripting & ML research', tools: ['Python', 'Java'] },
      { name: 'Rendering & shader effects', tools: ['OpenGL', 'GLSL', 'SFML'] },
    ],
  },
]


// ─── Global styles ─────────────────────────────────────────────────────────────

const GLOBAL_CSS = `
  @keyframes glitch-1 {
    0%,100%{clip-path:inset(0 0 92% 0);transform:translate(-5px,0);}
    15%{clip-path:inset(25% 0 55% 0);transform:translate(5px,0);}
    30%{clip-path:inset(55% 0 18% 0);transform:translate(-4px,2px);}
    50%{clip-path:inset(75% 0 8% 0);transform:translate(4px,-2px);}
    70%{clip-path:inset(10% 0 65% 0);transform:translate(-3px,1px);}
    85%{clip-path:inset(40% 0 35% 0);transform:translate(3px,0);}
  }
  @keyframes glitch-2 {
    0%,100%{clip-path:inset(78% 0 0 0);transform:translate(5px,0);}
    15%{clip-path:inset(0 0 68% 0);transform:translate(-5px,0);}
    30%{clip-path:inset(35% 0 38% 0);transform:translate(4px,-1px);}
    50%{clip-path:inset(5% 0 82% 0);transform:translate(-4px,2px);}
    70%{clip-path:inset(50% 0 28% 0);transform:translate(2px,-1px);}
    85%{clip-path:inset(18% 0 58% 0);transform:translate(-2px,0);}
  }
  .glitch-wrap{position:relative;display:inline-block;}
  .glitch-wrap::before,.glitch-wrap::after{content:attr(data-text);position:absolute;top:0;left:0;width:100%;height:100%;color:inherit;font-size:inherit;font-weight:inherit;line-height:inherit;}
  .glitch-wrap::before{color:#f43f5e;opacity:0;animation:glitch-1 0s infinite;}
  .glitch-wrap::after{color:#fbbf24;opacity:0;animation:glitch-2 0s infinite;}
  .glitch-wrap.active::before{opacity:0.85;animation-duration:0.35s;}
  .glitch-wrap.active::after{opacity:0.85;animation-duration:0.35s;}
  @keyframes ctaPulse {
    0%,100%{ box-shadow: 0 0 32px rgba(240,192,16,0.45), 0 4px 0 #b8920a; transform: scale(1); }
    50%{ box-shadow: 0 0 48px rgba(240,192,16,0.7), 0 4px 0 #b8920a; transform: scale(1.03); }
  }
`
function InjectGlobalStyles() {
  useEffect(() => {
    const el = document.createElement('style')
    el.textContent = GLOBAL_CSS
    document.head.appendChild(el)
    return () => document.head.removeChild(el)
  }, [])
  return null
}

// ─── Cursor lives in App.jsx (global) ──────────────────────────────────────────

// ─── Section heading ───────────────────────────────────────────────────────────

function SectionHeading({ children, center = false }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const chars = children.split('')
  return (
    <div ref={ref} style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 44, justifyContent: center ? 'center' : 'flex-start' }}>
      <motion.div initial={{ width: 0 }} animate={inView ? { width: 26 } : {}} transition={{ duration: 0.4, delay: 0.1 }}
        aria-hidden="true" style={{ height: 2, background: '#38bdf8', flexShrink: 0, overflow: 'hidden' }} />
      <h2 style={{ fontFamily: 'monospace', fontSize: 17, letterSpacing: '0.2em', color: '#38bdf8', margin: 0, fontWeight: 800, display: 'flex' }}>
        {chars.map((c, i) => (
          <motion.span key={i} initial={{ opacity: 0, y: 8 }} animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.15 + i * 0.03, duration: 0.3 }}>{c === ' ' ? '\u00A0' : c}</motion.span>
        ))}
      </h2>
      <motion.div initial={{ scaleX: 0 }} animate={inView ? { scaleX: 1 } : {}} transition={{ duration: 0.6, delay: 0.2 }}
        aria-hidden="true" style={{ flex: center ? 0 : 1, width: center ? 120 : undefined, height: 1, background: 'rgba(56,189,248,0.2)', transformOrigin: center ? 'right' : 'left' }} />
    </div>
  )
}

// ─── UE-style Boot Sequence ────────────────────────────────────────────────────

function BootSequence({ onDone }) {
  const [lines, setLines] = useState([])
  const bootLines = [
    { text: 'Unreal Engine 5.4.4  Copyright Epic Games, Inc.', color: '#475569' },
    { text: 'LogInit: Build: ++UE5+Release-5.4-CL-34568953', color: '#334155' },
    { text: 'LogInit: Initializing World Partition............  OK', color: '#475569' },
    { text: 'LogNanite: Nanite Virtualized Geometry...........  ENABLED', color: '#52e07a' },
    { text: 'LogLumen: Lumen Global Illumination..............  ENABLED', color: '#52e07a' },
    { text: 'LogChaos: Chaos Physics Engine...................  LOADED', color: '#4a9eff' },
    { text: 'LogNet: Network Replication Layer................  OK', color: '#475569' },
    { text: 'LogBlueprint: Compiling portfolio.BP.............  OK', color: '#475569' },
    { text: `OPERATOR: YAATHESHINI ASHOK KUMAR`, color: '#f1f5f9' },
    { text: `CLEARANCE: INFLEXION GAMES GAMEPLAY PROGRAMMER INTERN`, color: '#22d3ee' },
    { text: '> PORTFOLIO READY', color: '#22d3ee' },
  ]
  useEffect(() => {
    let i = 0
    const id = setInterval(() => {
      if (i < bootLines.length) {
        setLines(prev => [...prev, bootLines[i]])
      }
      i++
      if (i >= bootLines.length) { clearInterval(id); setTimeout(onDone, 800) }
    }, 220)
    return () => clearInterval(id)
  }, [])
  return (
    <motion.div exit={{ opacity: 0, scale: 1.02 }} transition={{ duration: 0.5 }}
      role="status" aria-label="Loading portfolio"
      style={{ position: 'fixed', inset: 0, background: '#020617', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', zIndex: 9999, fontFamily: 'monospace', padding: '0 8vw', gap: 0 }}>
      <div style={{ marginBottom: 28, width: 380 }}>
        <div style={{ fontSize: 10, color: '#1e293b', letterSpacing: '0.14em', marginBottom: 8 }}>LOADING PORTFOLIO — YAATHESHINI ASHOK KUMAR</div>
        <div style={{ height: 2, background: 'rgba(34,211,238,0.1)', borderRadius: 1, overflow: 'hidden' }}>
          <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: bootLines.length * 0.22, ease: 'linear' }}
            style={{ height: '100%', background: '#22d3ee' }} />
        </div>
      </div>
      {lines.filter(Boolean).map((l, i) => (
        <motion.p key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.08 }}
          style={{ color: l.color, fontSize: 11, letterSpacing: '0.06em', margin: '0 0 5px' }}>{l.text}</motion.p>
      ))}
      <motion.span aria-hidden="true" animate={{ opacity: [1, 0] }} transition={{ duration: 0.5, repeat: Infinity }}
        style={{ color: '#22d3ee', fontSize: 20, marginTop: 10 }}>_</motion.span>
    </motion.div>
  )
}

// ─── Glitch name ───────────────────────────────────────────────────────────────

function GlitchName() {
  const [glitching, setGlitching] = useState(false)
  useEffect(() => {
    const schedule = () => setTimeout(() => {
      setGlitching(true)
      // Multi-burst: glitch on, off, on, off
      setTimeout(() => setGlitching(false), 150)
      setTimeout(() => setGlitching(true), 250)
      setTimeout(() => setGlitching(false), 420)
      setTimeout(() => setGlitching(true), 480)
      setTimeout(() => { setGlitching(false); schedule() }, 700)
    }, 800 + Math.random() * 1800)
    schedule()
  }, [])
  return (
    <span className={`glitch-wrap${glitching ? ' active' : ''}`} data-text="Ashok Kumar" style={{ color: '#38bdf8', display: 'inline-block' }}>
      Ashok Kumar
    </span>
  )
}

// ─── UE pin helpers ────────────────────────────────────────────────────────────

function ExecArrowPin() {
  return (
    <svg aria-hidden="true" width="13" height="20" viewBox="0 0 13 20" fill="none" style={{ flexShrink: 0, filter: 'drop-shadow(0 0 3px rgba(255,255,255,0.55))' }}>
      <path d="M 1 1 L 1 19 L 12 10 Z" fill="white" stroke="rgba(0,0,0,0.45)" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

function ExecPinRow({ children, style = {} }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, margin: '0 -12px 10px', ...style }}>
      <ExecArrowPin />
      <div style={{ flex: 1, padding: '0 14px' }}>{children}</div>
      <ExecArrowPin />
    </div>
  )
}

function EventNodeSquare({ color = '#e03535' }) {
  return (
    <div aria-hidden="true" style={{
      width: 15, height: 15, borderRadius: 3, flexShrink: 0,
      border: `2.5px solid ${color}`,
      background: 'rgba(8,4,4,0.95)',
      boxShadow: `0 0 8px ${color}99`,
    }} />
  )
}

// ─── UE skill node themes (Pure / Macro / Function / Event) ───────────────────

const SKILL_NODE_THEMES = {
  PURE: {
    headerGradient: 'linear-gradient(180deg, #556b48 0%, #3d4f34 45%, #283222 100%)',
    headerHighlight: 'rgba(255,255,255,0.28)',
    body: '#141416',
    border: 'rgba(255,255,255,0.14)',
    headerText: 'Pure',
    accent: '#a4e881',
  },
  MACRO: {
    headerGradient: 'linear-gradient(180deg, #3a5f96 0%, #254878 45%, #162a48 100%)',
    headerHighlight: 'rgba(180,210,255,0.35)',
    body: '#181c26',
    border: 'rgba(255,255,255,0.14)',
    headerText: 'Macro',
    accent: '#d4c4a0',
  },
  FUNCTION: {
    headerGradient: 'linear-gradient(180deg, #2f5588 0%, #1b3d6e 45%, #142840 100%)',
    headerHighlight: 'rgba(180,210,255,0.30)',
    body: '#181c26',
    border: 'rgba(255,255,255,0.14)',
    headerText: 'Function',
    accent: '#90c4de',
  },
  'CUSTOM EVENT': {
    headerGradient: 'linear-gradient(180deg, #c42020 0%, #9b1111 45%, #6e0c0c 100%)',
    headerHighlight: 'rgba(255,180,180,0.30)',
    body: '#1c1c1f',
    border: 'rgba(255,255,255,0.14)',
    headerText: 'Custom Event',
    accent: '#f87171',
  },
}

function SkillNodeIcon({ type, accent }) {
  if (type === 'PURE') {
    return (
      <span aria-hidden="true" style={{
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontStyle: 'italic', fontWeight: 700, fontSize: 20,
        color: accent, lineHeight: 1, flexShrink: 0, width: 22, textAlign: 'center',
      }}>f</span>
    )
  }
  if (type === 'MACRO') {
    return (
      <svg aria-hidden="true" width="18" height="16" viewBox="0 0 18 16" fill="none" style={{ flexShrink: 0 }}>
        <rect x="1" y="3" width="16" height="12" rx="2" fill={accent} stroke="rgba(0,0,0,0.35)" strokeWidth="1" />
        <rect x="1" y="1" width="10" height="4" rx="1.5" fill={accent} opacity="0.85" />
      </svg>
    )
  }
  if (type === 'FUNCTION') {
    return (
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
        <text x="2" y="13" fill={accent} fontFamily="Georgia, serif" fontStyle="italic" fontWeight="700" fontSize="14">f</text>
      </svg>
    )
  }
  // CUSTOM EVENT — diamond
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
      <path d="M 7 1 L 13 7 L 7 13 L 1 7 Z" fill={accent} stroke={accent} strokeWidth="1" />
    </svg>
  )
}

function SkillUENode({ nodeType, title, children }) {
  const theme = SKILL_NODE_THEMES[nodeType] || SKILL_NODE_THEMES.FUNCTION
  return (
    <div style={{
      background: theme.body,
      border: `1px solid ${theme.border}`,
      borderRadius: 8,
      overflow: 'hidden',
      boxShadow: '0 8px 32px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.04)',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* UE-style header */}
      <div style={{
        background: theme.headerGradient,
        padding: '11px 14px',
        display: 'flex', alignItems: 'center', gap: 10,
        borderBottom: '1px solid rgba(0,0,0,0.45)',
        position: 'relative',
      }}>
        <div aria-hidden="true" style={{
          position: 'absolute', top: 0, left: 8, right: 8, height: 1,
          background: theme.headerHighlight, borderRadius: 1,
        }} />
        <SkillNodeIcon type={nodeType} accent={theme.accent} />
        <span style={{
          fontFamily: '-apple-system, "Segoe UI", sans-serif',
          fontSize: 16, fontWeight: 700, color: '#ffffff', letterSpacing: '0.02em',
        }}>{theme.headerText}</span>
      </div>

      {/* Body */}
      <div style={{ padding: '18px 18px 20px', flex: 1 }}>
        <div style={{
          fontFamily: '-apple-system, "Segoe UI", sans-serif',
          fontSize: 19, fontWeight: 800, color: '#ffffff',
          marginBottom: 16, lineHeight: 1.3, letterSpacing: '-0.01em',
        }}>{title}</div>
        {children}
      </div>
    </div>
  )
}

// ─── UE Node wrapper ───────────────────────────────────────────────────────────

function UENode({ nodeColor, nodeType, title, inputs = [], outputs = [], children, style = {}, collidable = false, logo = null, headerRight = 'arrow' }) {
  return (
    <div data-collidable={collidable ? 'true' : undefined} style={{
      position: 'relative',
      background: 'rgba(6,12,28,0.97)',
      border: '1px solid rgba(56,189,248,0.18)',
      borderLeft: `4px solid ${nodeColor}`,
      borderRadius: 6,
      overflow: 'hidden',
      boxShadow: `0 6px 40px rgba(0,0,0,0.75), 0 0 0 1px rgba(56,189,248,0.06), 0 0 20px rgba(0,0,0,0.4)`,
      ...style,
    }}>
      {/* Header — matches UE5 custom event node layout */}
      <div style={{
        background: nodeColor + '28',
        borderBottom: `2px solid ${nodeColor}80`,
        padding: '12px 16px 12px 14px',
        display: 'flex', alignItems: 'center', gap: 10,
        borderRadius: '5px 5px 0 0',
      }}>
        {/* Logo (if any) */}
        {logo && (
          <img src={logo} alt="" aria-hidden="true" style={{
            width: 30, height: 30, objectFit: 'contain', borderRadius: 4,
            background: 'rgba(255,255,255,0.07)', padding: 2, flexShrink: 0,
          }} />
        )}
        {/* Diamond icon — matches UE5 custom event symbol */}
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
          <path d="M 7 1 L 13 7 L 7 13 L 1 7 Z" fill={nodeColor} stroke={nodeColor} strokeWidth="1" strokeLinejoin="round" />
          <path d="M 7 3 L 11 7 L 7 11 L 3 7 Z" fill="rgba(255,255,255,0.18)" />
        </svg>
        {/* Two-line text: title top, nodeType below */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'monospace', fontSize: 18, fontWeight: 800, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</div>
          <div style={{ fontFamily: 'monospace', fontSize: 13, color: nodeColor, letterSpacing: '0.1em', marginTop: 2, opacity: 0.9 }}>{nodeType}</div>
        </div>
        {/* Header right icon — exec arrow or UE event square */}
        {headerRight === 'square'
          ? <EventNodeSquare color={nodeColor} />
          : headerRight === 'arrow' && (
            <svg aria-hidden="true" width="11" height="16" viewBox="0 0 11 16" fill="none" style={{ flexShrink: 0, filter: 'drop-shadow(0 0 3px rgba(255,255,255,0.4))' }}>
              <path d="M 1 1 L 1 15 L 10 8 Z" fill="white" stroke="rgba(0,0,0,0.4)" strokeWidth="1.2" strokeLinejoin="round" />
            </svg>
          )}
      </div>

      {/* Body */}
      <div style={{ padding: '18px 20px' }}>{children}</div>
    </div>
  )
}

// ─── Experience entry (single-active scroll zoom) ─────────────────────────────

function ExperienceEntry({ item, i, active }) {
  const isActive = item.status === 'ACTIVE'

  return (
    <motion.article
      id={`exp-entry-${i}`}
      animate={{
        scale: active ? 1 : 0.88,
        opacity: active ? 1 : 0.38,
      }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      style={{ marginBottom: 28, transformOrigin: 'top center' }}
    >
      <div style={{ display: 'flex', gap: 28 }}>
        {/* Spine */}
        <div aria-hidden="true" style={{ display: 'flex', flexDirection: 'column', alignItems: isActive ? 'flex-start' : 'center', flexShrink: 0, width: isActive ? 72 : 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14 }}>
            <motion.div
              animate={isActive ? { scale: [1, 1.5, 1], opacity: [1, 0.5, 1] } : {}}
              transition={{ duration: 2, repeat: Infinity }}
              style={{ width: 16, height: 16, borderRadius: '50%', flexShrink: 0, background: isActive ? item.nodeColor : 'transparent', border: `2px solid ${isActive ? item.nodeColor : '#334155'}` }}
            />
            {isActive && (
              <motion.span
                animate={{ opacity: [1, 0.45, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{
                  fontFamily: 'monospace',
                  fontSize: 13,
                  fontWeight: 800,
                  color: item.nodeColor,
                  letterSpacing: '0.18em',
                  whiteSpace: 'nowrap',
                }}
              >
                LIVE
              </motion.span>
            )}
          </div>
          {i < EXPERIENCE.length - 1 && (
            <div style={{ width: 1, flex: 1, minHeight: 60, marginTop: 8, marginLeft: 7, background: `linear-gradient(to bottom, ${item.nodeColor}70, ${item.nodeColor}10)` }} />
          )}
        </div>

        {/* UE Node card */}
        <div style={{ flex: 1 }}>
          <UENode
            nodeColor={item.nodeColor}
            nodeType={item.nodeType}
            title={item.role}
            inputs={item.inputs}
            outputs={item.outputs}
            logo={item.logo}
            headerRight="square"
            collidable
          >
            <div style={{ marginBottom: 12 }}>
              <ExecPinRow>
                <p style={{ fontSize: 19, color: '#ffffff', margin: 0 }}>
                  <span style={{ color: '#ffffff', fontWeight: 700 }}>{item.org}</span>
                  <span style={{ color: '#F0C010', margin: '0 8px' }}>·</span>
                  <span style={{ color: '#90c4de' }}>{item.location}</span>
                  <span style={{ color: '#F0C010', margin: '0 8px' }}>·</span>
                  <span style={{ color: '#F0C010', fontWeight: 700, fontFamily: 'monospace', fontSize: 18, letterSpacing: '0.04em' }}>{item.duration}</span>
                </p>
              </ExecPinRow>
            </div>

            <div role="list" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
              {item.tags.map(t => (
                <span key={t} role="listitem" style={{ fontFamily: 'monospace', fontSize: 12, color: '#ffffff', border: `1px solid ${item.nodeColor}60`, padding: '3px 10px', borderRadius: 2, background: item.nodeColor + '18' }}>{t}</span>
              ))}
            </div>

            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 9 }}>
              {item.bullets.map((b, j) => (
                <li key={j} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <span aria-hidden="true" style={{ color: item.nodeColor, fontFamily: 'monospace', fontSize: 14, flexShrink: 0, marginTop: 2 }}>›</span>
                  <span style={{ fontSize: 17, color: '#ffffff', lineHeight: 1.75 }}>{b}</span>
                </li>
              ))}
            </ul>
          </UENode>
        </div>
      </div>
    </motion.article>
  )
}

// ─── Experience section with single-active tracking ───────────────────────────

function ExperienceSection() {
  const [activeIdx, setActiveIdx] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const center = window.innerHeight / 2
      let bestIdx = 0
      let bestDist = Infinity
      EXPERIENCE.forEach((_, i) => {
        const el = document.getElementById(`exp-entry-${i}`)
        if (!el) return
        const r = el.getBoundingClientRect()
        const dist = Math.abs(r.top + r.height / 2 - center)
        if (dist < bestDist) { bestDist = dist; bestIdx = i }
      })
      setActiveIdx(bestIdx)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <section id="sec-experience" aria-label="Work experience" style={{ padding: '80px 64px', maxWidth: 1000, margin: '0 auto', position: 'relative', zIndex: 10 }}>
      <SectionHeading>XP.EARNED</SectionHeading>
      {EXPERIENCE.map((item, i) => (
        <ExperienceEntry key={item.role} item={item} i={i} active={i === activeIdx} />
      ))}
    </section>
  )
}

// ─── Education UE node ─────────────────────────────────────────────────────────

function EducationSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }}>
      <UENode nodeColor="#22d3ee" nodeType="ACTOR" title={EDUCATION.degree} inputs={['Enroll', 'Year']} outputs={['Graduate', 'BSc Honors']} logo="/assets/uofa.jpg" headerRight="none">
        <ExecPinRow style={{ marginBottom: 20 }}>
          <p style={{ fontSize: 20, color: '#b8d4ea', margin: 0 }}>
            <span style={{ color: '#ffffff', fontWeight: 700 }}>{EDUCATION.school}</span>
            <span style={{ color: '#F0C010', margin: '0 8px' }}>·</span>
            <span style={{ color: '#F0C010', fontWeight: 700, fontFamily: 'monospace', fontSize: 18, letterSpacing: '0.04em' }}>{EDUCATION.duration}</span>
            <span style={{ fontFamily: 'monospace', fontSize: 13, color: '#38bdf8', border: '1px solid rgba(56,189,248,0.4)', padding: '2px 8px', borderRadius: 2, marginLeft: 12 }}>GRADUATING 2026</span>
          </p>
        </ExecPinRow>
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontFamily: 'monospace', fontSize: 14, color: '#F0C010', letterSpacing: '0.12em', marginBottom: 10 }}>RELEVANT COURSEWORK</div>
          <div role="list" style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            {EDUCATION.courses.map(c => <span key={c} role="listitem" style={{ fontSize: 13, color: '#ffffff', border: '1px solid rgba(56,189,248,0.3)', padding: '3px 10px', borderRadius: 2, background: 'rgba(8,30,60,0.5)' }}>{c}</span>)}
          </div>
        </div>
        <div style={{ fontFamily: 'monospace', fontSize: 15, color: '#F0C010', letterSpacing: '0.12em', marginBottom: 12 }}>AWARDS & SCHOLARSHIPS</div>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'nowrap' }}>
          {EDUCATION.scholarships.map(s => (
            <div key={s.name} style={{ flex: '1 1 0', background: 'rgba(8,40,80,0.7)', border: '1px solid rgba(240,192,16,0.35)', borderRadius: 6, padding: '16px 18px' }}>
              <div style={{ fontFamily: 'monospace', fontSize: 18, color: '#F0C010', fontWeight: 700, marginBottom: 6 }}>{s.value}</div>
              <div style={{ fontSize: 15, color: '#ffffff', fontWeight: 600, lineHeight: 1.4 }}>{s.name}</div>
              <div style={{ fontFamily: 'monospace', fontSize: 12, color: '#7aabcc', marginTop: 5 }}>{s.year}</div>
            </div>
          ))}
        </div>
      </UENode>
    </motion.div>
  )
}

// ─── Social Sidebar ────────────────────────────────────────────────────────────

function SocialSidebar() {
  const base = (accent) => ({
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: 64, height: 64, borderRadius: 8, textDecoration: 'none',
    color: '#F0C010', transition: 'color 0.2s, background 0.2s, transform 0.15s',
  })
  const enter = (accent) => (e) => {
    e.currentTarget.style.color = '#ffffff'
    e.currentTarget.style.background = `rgba(240,192,16,0.18)`
    e.currentTarget.style.transform = 'scale(1.12)'
  }
  const leave = (e) => {
    e.currentTarget.style.color = '#F0C010'
    e.currentTarget.style.background = 'transparent'
    e.currentTarget.style.transform = 'scale(1)'
  }
  const divider = <div style={{ width: 36, height: 1, background: 'rgba(240,192,16,0.25)', margin: '2px 0' }} />

  return (
    <div aria-label="Social links" style={{
      position: 'fixed', left: 0, top: '50%', transform: 'translateY(-50%)',
      zIndex: 200, display: 'flex', flexDirection: 'column', alignItems: 'center',
      gap: 2, padding: '14px 4px',
      background: 'rgba(5,12,26,0.97)', backdropFilter: 'blur(14px)',
      borderRight: '2px solid rgba(240,192,16,0.35)',
      borderTop: '1px solid rgba(240,192,16,0.2)',
      borderBottom: '1px solid rgba(240,192,16,0.2)',
      borderRadius: '0 10px 10px 0',
      boxShadow: '4px 0 24px rgba(240,192,16,0.08)',
    }}>
      {/* GitHub */}
      <a href="https://github.com/Yaatheshini" target="_blank" rel="noopener noreferrer"
        aria-label="GitHub profile" style={base()}
        onMouseEnter={enter()} onMouseLeave={leave}>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
        </svg>
      </a>

      {divider}

      {/* LinkedIn */}
      <a href="https://www.linkedin.com/in/yaatheshini/" target="_blank" rel="noopener noreferrer"
        aria-label="LinkedIn profile" style={base()}
        onMouseEnter={enter()} onMouseLeave={leave}>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      </a>

      {divider}

      {/* Email */}
      <a href="mailto:yaathesh@ualberta.ca" aria-label="Send email" style={base()}
        onMouseEnter={enter()} onMouseLeave={leave}>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      </a>
    </div>
  )
}

// ─── Road Rash Biker (follows cursor at bottom) ────────────────────────────────

function RoadRashCharacter() {
  const containerRef = useRef(null)
  const rearSpokeRef = useRef(null)
  const frontSpokeRef = useRef(null)

  useEffect(() => {
    const W = 150
    let targetX = window.innerWidth / 2
    let posX = window.innerWidth / 2
    let facing = 1        // 1 = right, -1 = left
    let wheelAngle = 0
    let rafId = null

    const onMove = e => {
      targetX = Math.max(W / 2, Math.min(window.innerWidth - W / 2, e.clientX))
    }
    document.addEventListener('pointermove', onMove, { passive: true })

    const tick = () => {
      const speed = (targetX - posX) * 0.14
      posX += speed

      if (containerRef.current) {
        containerRef.current.style.left = `${posX - W / 2}px`

        // Sample terrain height at bike centre
        // Front hill canvas y (0=top of 120px canvas). Lower canvas y = higher on screen.
        const terrainCanvasY = getTerrainY(posX)
        // Distance from viewport bottom = 120 - terrainCanvasY
        // Wheel bottom is 5px from SVG bottom (cy=78, r=22 → 78+22=100, SVG height=105 → 5px gap)
        // So bottom offset = (120 - terrainCanvasY) - 5
        const bottomPx = 120 - terrainCanvasY - 5
        containerRef.current.style.bottom = `${bottomPx}px`

        // Terrain slope → tilt bike
        const slopeY = getTerrainY(posX + 4) - getTerrainY(posX - 4)
        const slopeDeg = Math.atan2(slopeY, 8) * (180 / Math.PI)

        // Speed-based lean + terrain slope tilt
        const speedLean = Math.max(-14, Math.min(14, speed * 0.9))
        containerRef.current.style.transform = `rotate(${speedLean + slopeDeg}deg)`

        // Always spin wheels: idle base + speed boost
        const idleSpin = 0.35                          // slow idle rotation per frame
        const moveSpin = Math.abs(speed) * 3.5         // extra spin proportional to movement
        wheelAngle += idleSpin + moveSpin

        const t = `rotate(${wheelAngle})`
        if (rearSpokeRef.current) rearSpokeRef.current.setAttribute('transform', t)
        if (frontSpokeRef.current) frontSpokeRef.current.setAttribute('transform', t)

        if (Math.abs(speed) > 0.3) {
          const newFacing = speed > 0 ? 1 : -1
          if (newFacing !== facing) {
            facing = newFacing
            containerRef.current.dataset.facing = facing
          }
        }
      }
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)

    return () => {
      document.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div ref={containerRef} aria-hidden="true" style={{
      position: 'fixed', bottom: 24, left: 0,
      width: 150, pointerEvents: 'none', zIndex: 149,
      willChange: 'transform, left, bottom',
      transformOrigin: '50% 100%',
    }}>
      <svg width="150" height="105" viewBox="0 0 150 105" fill="none" xmlns="http://www.w3.org/2000/svg">

        {/* ── Ground shadow ── */}
        <ellipse cx="75" cy="103" rx="55" ry="5" fill="rgba(0,0,0,0.32)" />

        {/* ── EXHAUST PIPE ── */}
        <path d="M 42 72 Q 30 76 16 78" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
        <path d="M 42 72 Q 30 76 16 78" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        {/* Exhaust smoke puffs */}
        <circle cx="13" cy="77" r="3.5" fill="rgba(148,163,184,0.25)" />
        <circle cx="8" cy="75" r="2.5" fill="rgba(148,163,184,0.15)" />

        {/* ── REAR WHEEL ── */}
        <circle cx="36" cy="78" r="22" fill="#12071e" stroke="#7c3aed" strokeWidth="2.5" />
        <circle cx="36" cy="78" r="20" stroke="#a78bfa" strokeWidth="1" fill="none" strokeDasharray="5 4" opacity="0.35" />
        <g transform="translate(36,78)">
          <g ref={rearSpokeRef}>
            <line x1="0" y1="-19" x2="0" y2="19" stroke="#8b5cf6" strokeWidth="1.8" opacity="0.8" />
            <line x1="-19" y1="0" x2="19" y2="0" stroke="#8b5cf6" strokeWidth="1.8" opacity="0.8" />
            <line x1="-13.5" y1="-13.5" x2="13.5" y2="13.5" stroke="#a78bfa" strokeWidth="1.2" opacity="0.5" />
            <line x1="13.5" y1="-13.5" x2="-13.5" y2="13.5" stroke="#a78bfa" strokeWidth="1.2" opacity="0.5" />
          </g>
        </g>
        <circle cx="36" cy="78" r="4.5" fill="#7c3aed" />

        {/* ── FRONT WHEEL ── */}
        <circle cx="116" cy="78" r="20" fill="#12071e" stroke="#7c3aed" strokeWidth="2.5" />
        <circle cx="116" cy="78" r="18" stroke="#a78bfa" strokeWidth="1" fill="none" strokeDasharray="5 4" opacity="0.35" />
        <g transform="translate(116,78)">
          <g ref={frontSpokeRef}>
            <line x1="0" y1="-17" x2="0" y2="17" stroke="#8b5cf6" strokeWidth="1.8" opacity="0.8" />
            <line x1="-17" y1="0" x2="17" y2="0" stroke="#8b5cf6" strokeWidth="1.8" opacity="0.8" />
            <line x1="-12" y1="-12" x2="12" y2="12" stroke="#a78bfa" strokeWidth="1.2" opacity="0.5" />
            <line x1="12" y1="-12" x2="-12" y2="12" stroke="#a78bfa" strokeWidth="1.2" opacity="0.5" />
          </g>
        </g>
        <circle cx="116" cy="78" r="4" fill="#7c3aed" />

        {/* ── FRAME / SWINGARM ── */}
        <path d="M 36 78 L 62 60" stroke="#5b21b6" strokeWidth="5" strokeLinecap="round" />
        {/* Lower frame rail */}
        <path d="M 36 78 L 60 72 L 96 68 L 116 76" stroke="#4c1d95" strokeWidth="4" strokeLinecap="round" fill="none" />
        {/* Upper frame spine */}
        <path d="M 60 60 L 78 46 L 104 50" stroke="#6d28d9" strokeWidth="5" strokeLinecap="round" fill="none" />

        {/* ── BIKE BODYWORK ── */}
        {/* Rear fairing / tail */}
        <path d="M 34 58 Q 52 46 66 58 L 58 72 L 36 70 Z" fill="#7c3aed" stroke="#8b5cf6" strokeWidth="1.2" />
        {/* Main tank */}
        <path d="M 66 55 Q 76 40 100 44 L 104 58 L 68 60 Z" fill="#8b5cf6" stroke="#a78bfa" strokeWidth="1.5" />
        {/* Tank highlight stripe */}
        <path d="M 70 50 Q 82 42 98 46" stroke="#c4b5fd" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.6" />
        {/* Front fairing */}
        <path d="M 100 46 Q 118 42 124 58 L 114 62 L 102 58 Z" fill="#7c3aed" stroke="#8b5cf6" strokeWidth="1.2" />
        {/* Seat */}
        <path d="M 63 52 Q 76 44 88 47 L 85 56 L 61 58 Z" fill="#3b0764" stroke="#7c3aed" strokeWidth="1" />

        {/* ── FRONT FORK ── */}
        <path d="M 104 50 L 114 62 L 116 76" stroke="#6d28d9" strokeWidth="4" strokeLinecap="round" fill="none" />

        {/* ── HEADLIGHT ── */}
        <ellipse cx="122" cy="56" rx="7" ry="5" fill="#fde68a" opacity="0.95" />
        <ellipse cx="122" cy="56" rx="7" ry="5" fill="none" stroke="#fbbf24" strokeWidth="1" />
        {/* Headlight glow */}
        <ellipse cx="122" cy="56" rx="12" ry="8" fill="#fbbf24" opacity="0.12" />

        {/* ── FOOT PEGS ── */}
        <rect x="48" y="70" width="10" height="3" rx="1.5" fill="#94a3b8" />
        <rect x="104" y="66" width="9" height="3" rx="1.5" fill="#94a3b8" />

        {/* ── HANDLEBARS ── */}
        <path d="M 104 48 L 110 42 L 116 46" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" fill="none" />

      </svg>
    </div>
  )
}

// ─── Shared terrain state (lets RoadRashCharacter read the live hill height) ──
const terrainState = { t: 0, canvasWidth: typeof window !== 'undefined' ? window.innerWidth : 1440 }

// Returns the y-position (in canvas pixels, 0=top) of the front hill at screen x
function getTerrainY(screenX) {
  const { t, canvasWidth: W } = terrainState
  return 96
    - Math.sin((screenX / W) * Math.PI * 4 + t * 1.2 + 2.5) * 8
    - Math.sin((screenX / W) * Math.PI * 7 + t * 1.56 + 1.75) * 3.2
}

// ─── Parallax terrain strip ────────────────────────────────────────────────────

function TerrainStrip() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let rafId
    let t = 0

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = 120
      terrainState.canvasWidth = window.innerWidth
    }
    resize()
    window.addEventListener('resize', resize)

    const drawLayer = (phase, amplitude, speed, yBase, color) => {
      ctx.beginPath()
      ctx.moveTo(0, canvas.height)
      for (let x = 0; x <= canvas.width; x += 3) {
        const y = yBase
          - Math.sin((x / canvas.width) * Math.PI * 4 + t * speed + phase) * amplitude
          - Math.sin((x / canvas.width) * Math.PI * 7 + t * speed * 1.3 + phase * 0.7) * (amplitude * 0.4)
        ctx.lineTo(x, y)
      }
      ctx.lineTo(canvas.width, canvas.height)
      ctx.closePath()
      ctx.fillStyle = color
      ctx.fill()
    }

    const loop = () => {
      t += 0.012
      terrainState.t = t   // share with bike
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Back hills — slow, large, muted
      drawLayer(0, 18, 0.4, 72, 'rgba(8,20,55,0.9)')
      // Mid hills — medium speed
      drawLayer(1.2, 13, 0.7, 84, 'rgba(20,40,90,0.95)')
      // Front hills — fast, smaller
      drawLayer(2.5, 8, 1.2, 96, 'rgba(30,58,120,0.98)')
      // Ground strip at bottom
      ctx.fillStyle = 'rgba(10,15,40,1)'
      ctx.fillRect(0, 105, canvas.width, 15)

      // Thin glowing ridge on the front hill
      ctx.beginPath()
      for (let x = 0; x <= canvas.width; x += 3) {
        const y = getTerrainY(x)
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
      }
      ctx.strokeStyle = 'rgba(96,165,250,0.35)'
      ctx.lineWidth = 1.5
      ctx.stroke()

      rafId = requestAnimationFrame(loop)
    }
    loop()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        width: '100vw',
        height: 120,
        zIndex: 148,
        pointerEvents: 'none',
      }}
    />
  )
}



function HintToast() {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 6000)
    return () => clearTimeout(t)
  }, [])
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.4 }}
          style={{
            position: 'fixed', bottom: 28, left: '50%', transform: 'translateX(-50%)',
            zIndex: 300, background: 'rgba(5,12,26,0.97)',
            border: '1px solid rgba(240,192,16,0.4)',
            borderRadius: 6, padding: '10px 22px',
            fontFamily: 'monospace', fontSize: 12, color: '#F0C010',
            letterSpacing: '0.08em', whiteSpace: 'nowrap',
            boxShadow: '0 4px 24px rgba(0,0,0,0.6)',
            display: 'flex', alignItems: 'center', gap: 14,
          }}>
          <span>🏍️</span>
          <span style={{ color: '#ffffff' }}>Biker follows your <span style={{ color: '#F0C010' }}>cursor</span> at the bottom</span>
          <span style={{ color: '#38bdf8' }}>·</span>
          <span style={{ color: '#ffffff' }}>Check <span style={{ color: '#F0C010' }}>quest tracker</span> ↗</span>
          <button onClick={() => setVisible(false)} aria-label="Dismiss hint"
            style={{ background: 'none', border: 'none', color: '#5a8aaa', fontSize: 14, marginLeft: 8, lineHeight: 1 }}>✕</button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ─── Video CTA ─────────────────────────────────────────────────────────────────

function WatchVideoButton({ style = {} }) {
  return (
    <Link
      to="/video"
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 12,
        fontFamily: 'monospace', fontSize: 15, fontWeight: 800,
        color: '#050c1a', background: '#F0C010', textDecoration: 'none',
        padding: '16px 32px', borderRadius: 6, letterSpacing: '0.14em',
        boxShadow: '0 0 32px rgba(240,192,16,0.45), 0 4px 0 #b8920a',
        border: '2px solid #ffe566',
        animation: 'ctaPulse 2.2s ease-in-out infinite',
        ...style,
      }}
    >
      <span aria-hidden="true" style={{ fontSize: 18 }}>▶</span>
      VIEW DEMO
    </Link>
  )
}

// ─── Skills as list ────────────────────────────────────────────────────────────

function SkillsSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }}>
      <div style={{ display: 'flex', justifyContent: 'center', padding: '0 64px' }}>
        <div
          id="sec-skills-cards"
          role="list"
          aria-label="System capabilities"
          style={{
            display: 'flex',
            gap: 20,
            overflowX: 'auto',
            overflowY: 'hidden',
            padding: '4px 4px 28px',
            scrollSnapType: 'x mandatory',
            WebkitOverflowScrolling: 'touch',
            scrollbarWidth: 'thin',
            scrollbarColor: 'rgba(56,189,248,0.4) transparent',
            maxWidth: '100%',
          }}
        >
          {SKILL_GROUPS.map((group, gi) => (
            <motion.div
              key={group.label}
              role="listitem"
              initial={{ opacity: 0, x: 30 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ delay: gi * 0.08, duration: 0.5 }}
              style={{ flex: '0 0 380px', scrollSnapAlign: 'center' }}
            >
              <SkillUENode nodeType={group.nodeType} title={group.label}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {group.items.map((item, si) => (
                    <motion.div
                      key={item.name}
                      initial={{ opacity: 0, x: -10 }}
                      animate={inView ? { opacity: 1, x: 0 } : {}}
                      transition={{ delay: gi * 0.08 + si * 0.05 }}
                      style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                    >
                      <span style={{
                        fontSize: 17, color: '#ffffff', fontWeight: 600,
                        lineHeight: 1.45, letterSpacing: '0.01em',
                      }}>{item.name}</span>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {item.tools.map(tool => (
                          <span key={tool} style={{
                            fontFamily: 'monospace', fontSize: 13, fontWeight: 600,
                            color: '#ffffff',
                            border: '1px solid rgba(255,255,255,0.22)',
                            padding: '4px 10px', borderRadius: 3,
                            background: 'rgba(255,255,255,0.07)',
                          }}>{tool}</span>
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </SkillUENode>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

// ─── Main ──────────────────────────────────────────────────────────────────────

export default function HUDConcept() {
  const [booted, setBooted] = useState(false)
  const { scrollYProgress, scrollY } = useScroll()
  const heroOpacity = useTransform(scrollYProgress, [0, 0.1], [1, 0])
  const heroY = useTransform(scrollY, [0, 600], [0, -80])

  return (
    <div style={{ background: '#050c1a', minHeight: '100vh', color: '#eef4ff', position: 'relative', overflowX: 'hidden' }}>
      <InjectGlobalStyles />
      <AnimatePresence>{!booted && <BootSequence onDone={() => {
        setBooted(true)
        window.dispatchEvent(new Event('portfolio-booted'))
      }} />}</AnimatePresence>

      {booted && (
        <>
          {/* Blueprint graph background */}
          <BlueprintBackground />

          {/* Blue-tinted vignette to reinforce blueprint feel */}
          <div aria-hidden="true" style={{
            position: 'fixed', inset: 0, zIndex: 1, pointerEvents: 'none',
            background: 'radial-gradient(ellipse 90% 90% at 50% 50%, rgba(10,30,80,0.25) 0%, rgba(5,12,26,0.7) 100%)'
          }} />

          {/* Road Rash biker — follows cursor at bottom */}
          <TerrainStrip />
          <RoadRashCharacter />

          {/* Fixed social sidebar */}
          <SocialSidebar />

          {/* Hint toast on first load */}
          <HintToast />

          <a href="#sec-experience" style={{ position: 'absolute', left: -9999, top: 'auto', width: 1, height: 1, overflow: 'hidden' }}
            onFocus={e => { e.target.style.left = '20px'; e.target.style.width = 'auto'; e.target.style.height = 'auto' }}
            onBlur={e => { e.target.style.left = '-9999px'; e.target.style.width = '1px'; e.target.style.height = '1px' }}>Skip to main content</a>

          {/* Nav */}
          <header style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 48px', height: 52, background: 'rgba(5,12,26,0.97)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(56,189,248,0.2)' }}>
            <div style={{ fontFamily: 'monospace', fontSize: 13, color: '#F0C010', letterSpacing: '0.15em', fontWeight: 700 }}>YAATHESHINI</div>
            <nav aria-label="Main navigation">
              <ul style={{ display: 'flex', gap: 28, listStyle: 'none', margin: 0, padding: 0 }}>
                {[
                  { label: 'MISSION LOG', href: '#sec-experience' },
                  { label: 'EDUCATION', href: '#sec-education' },
                  { label: 'SKILLS', href: '#sec-skills' },
                  { label: 'DEMO', to: '/video' },
                ].map(({ label, href, to }) => (
                  <li key={label}>
                    {to ? (
                      <Link to={to}
                        style={{ fontSize: 13, letterSpacing: '0.12em', color: '#F0C010', textDecoration: 'none', transition: 'color 0.2s', fontWeight: 600 }}
                        onMouseEnter={e => e.currentTarget.style.color = '#ffffff'}
                        onMouseLeave={e => e.currentTarget.style.color = '#F0C010'}>{label}</Link>
                    ) : (
                      <a href={href}
                        onClick={e => { e.preventDefault(); document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' }) }}
                        style={{ fontSize: 13, letterSpacing: '0.12em', color: '#90c4de', textDecoration: 'none', transition: 'color 0.2s', fontWeight: 500 }}
                        onMouseEnter={e => e.currentTarget.style.color = '#F0C010'}
                        onMouseLeave={e => e.currentTarget.style.color = '#90c4de'}>{label}</a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
            <span><span style={{ fontFamily: 'monospace', fontSize: 11, color: '#3a5878' }}>SYS </span><span style={{ fontFamily: 'monospace', fontSize: 11, color: '#38bdf8' }}>ONLINE</span></span>
          </header>

          <motion.div aria-hidden="true" style={{ position: 'fixed', top: 52, left: 0, height: 2, background: '#38bdf8', scaleX: scrollYProgress, transformOrigin: 'left', zIndex: 200 }} />

          {/* Hero */}
          <motion.section id="sec-hero" aria-label="Introduction"
            style={{ opacity: heroOpacity, y: heroY, minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '48px 64px 80px 120px', position: 'relative', zIndex: 10 }}>
            <div style={{ maxWidth: 760 }}>
              <motion.p initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
                style={{ fontFamily: 'monospace', fontSize: 14, color: '#F0C010', letterSpacing: '0.1em', margin: '0 0 24px' }} aria-hidden="true">
                [ INFLEXION GAMES INTERN : GRADUATING AUG 2026]
              </motion.p>
              <motion.h1 initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                style={{ fontSize: 'clamp(44px,6.5vw,84px)', fontWeight: 800, lineHeight: 1.05, margin: '0 0 16px', letterSpacing: '-0.02em' }}>
                Yaatheshini<br /><GlitchName />
              </motion.h1>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.95 }}
                style={{ fontFamily: 'monospace', fontSize: 14, color: '#F0C010', letterSpacing: '0.1em', margin: '0 0 24px' }}>
                GAME ENGINE PROGRAMMER · VR GAME DEVELOPER · ML RESEARCHER · GRADUATING 2026
              </motion.p>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}
                style={{ fontSize: 18, color: '#ffffff', lineHeight: 1.8, maxWidth: 560, margin: 0 }}>
                BSc Computing Science (Honors), University of Alberta<br />
                Working on Conan Exiles Multiplayer in UE5 at Inflexion Games.
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.25 }}
                style={{ marginTop: 36 }}>
                <WatchVideoButton />
              </motion.div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.35 }} style={{ marginTop: 40, maxWidth: 500 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontFamily: 'monospace', fontSize: 10, color: '#F0C010', letterSpacing: '0.1em', fontWeight: 600 }}>EXPERIENCE POINTS</span>
                  <span style={{ fontFamily: 'monospace', fontSize: 10, color: '#fbbf24', fontWeight: 700 }}>LV.2 · ADVANCED BEGINNER</span>
                </div>
                <div role="progressbar" aria-valuenow={72} aria-valuemin={0} aria-valuemax={100} aria-label="Career progress"
                  style={{ height: 6, background: 'rgba(56,189,248,0.1)', borderRadius: 3, overflow: 'hidden', border: '1px solid rgba(56,189,248,0.15)' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: '72%' }} transition={{ delay: 1.6, duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                    style={{ height: '100%', background: '#38bdf8', borderRadius: 3, position: 'relative' }}>
                    <motion.div aria-hidden="true" animate={{ x: ['-100%', '300%'] }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear', repeatDelay: 2.5 }}
                      style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.28)', width: '28%' }} />
                  </motion.div>
                </div>
              </motion.div>
            </div>
            <div aria-hidden="true" style={{ position: 'absolute', bottom: 48, right: 64, fontFamily: 'monospace', fontSize: 11, lineHeight: 2.2, textAlign: 'right' }}>
              <div style={{ color: '#5a8aaa' }}>EMPLOYER <span style={{ color: '#fbbf24', fontWeight: 700 }}>INFLEXION GAMES</span></div>
              <div style={{ color: '#5a8aaa' }}>ENGINE <span style={{ color: '#90c4de' }}>UNREAL ENGINE 5.4</span></div>
              <div style={{ color: '#5a8aaa' }}>STATUS <span style={{ color: '#38bdf8' }}>ACTIVE DEPLOYMENT</span></div>
            </div>
          </motion.section>

          <main>
            <ExperienceSection />

            <section id="sec-education" aria-label="Education" style={{ padding: '80px 64px', maxWidth: 1000, margin: '0 auto', position: 'relative', zIndex: 10 }}>
              <SectionHeading>EDUCATION.TRAINING</SectionHeading>
              <EducationSection />
            </section>

            <section id="sec-skills" aria-label="Technical skills" style={{ padding: '80px 64px', position: 'relative', zIndex: 10 }}>
              <div style={{ maxWidth: 1000, margin: '0 auto 44px', textAlign: 'center' }}>
                <SectionHeading center>SYS.CAPABILITIES</SectionHeading>
              </div>
              <SkillsSection />
            </section>

          </main>

          <footer style={{ padding: '32px 64px 160px', borderTop: '1px solid rgba(56,189,248,0.12)', position: 'relative', zIndex: 10, textAlign: 'center' }}>
            <p style={{ fontFamily: 'monospace', fontSize: 12, color: '#5a8aaa', letterSpacing: '0.1em', margin: 0 }}>
              END OF TRANSMISSION · YAATHESHINI ASHOK KUMAR
            </p>
          </footer>
        </>
      )}
    </div>
  )
}
