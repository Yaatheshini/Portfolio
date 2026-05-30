import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
import {
  JOURNEY_1_TASKS,
  getJourneyPhase,
  isDemoComplete,
  isJourney2PanelActive,
  isLevel3PopupDismissed,
  activateJourney2Panel,
  dismissLevel3Popup,
  loadJourney2Visited,
  markJourney2Visited,
  unlockJourney3,
} from '../data/journey'

function QuestList({ sections, isDone, onQuestClick, gold = false }) {
  const accent = gold ? '#F0C010' : '#22d3ee'
  return (
    <ul style={{ padding: 0, margin: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
      {sections.map(section => {
        const done = isDone(section)
        return (
          <li key={section.id}>
            <button
              type="button"
              onClick={() => onQuestClick?.(section)}
              aria-label={`${done ? 'Completed: ' : 'Go to: '}${section.label}`}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                background: 'none', border: 'none', cursor: onQuestClick ? 'pointer' : 'default',
                padding: 0, width: '100%', textAlign: 'left',
              }}
            >
              <div
                aria-hidden="true"
                style={{
                  width: 16, height: 16, borderRadius: 2, flexShrink: 0,
                  border: `1.5px solid ${done ? accent : '#64748b'}`,
                  background: done ? accent : 'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                {done && (
                  <svg width="8" height="7" viewBox="0 0 8 7" fill="none">
                    <path d="M1 3.5L3 5.5L7 1" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
              <span style={{
                fontSize: 13,
                color: done ? accent : '#f1f5f9',
                letterSpacing: '0.04em',
                textDecoration: done ? 'line-through' : 'none',
                textDecorationColor: accent,
                opacity: done ? 0.65 : 1,
              }}>
                {section.label}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function PanelCorners({ color = '#F0C010', size = 14, stroke = 3 }) {
  return (
    <>
      {[['top', 'left'], ['top', 'right'], ['bottom', 'left'], ['bottom', 'right']].map(([v, h]) => (
        <div key={v + h} aria-hidden="true" style={{
          position: 'absolute', [v]: -2, [h]: -2,
          width: size, height: size,
          borderTop: v === 'top' ? `${stroke}px solid ${color}` : 'none',
          borderBottom: v === 'bottom' ? `${stroke}px solid ${color}` : 'none',
          borderLeft: h === 'left' ? `${stroke}px solid ${color}` : 'none',
          borderRight: h === 'right' ? `${stroke}px solid ${color}` : 'none',
        }} />
      ))}
    </>
  )
}

function LevelUpPopup({
  levelLabel,
  subtitle,
  completedLabel,
  completedSections,
  newSections,
  isDone,
  onClose,
  showNewMissions = true,
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 9000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        pointerEvents: 'auto',
      }}
    >
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'rgba(2,6,23,0.6)' }} />
      <motion.div
        initial={{ opacity: 0.3 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 1.1, ease: 'easeOut' }}
        style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(240,192,16,0.22), transparent)', pointerEvents: 'none' }}
      />

      <motion.div
        layoutId="journey-panel"
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        style={{
          position: 'relative',
          width: 'min(420px, calc(100vw - 48px))',
          background: 'rgba(5,12,26,0.98)',
          border: '2px solid #F0C010',
          borderRadius: 8,
          fontFamily: 'monospace',
          boxShadow: '0 0 60px rgba(240,192,16,0.25), 0 0 120px rgba(240,192,16,0.1)',
          pointerEvents: 'auto',
          overflow: 'hidden',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          style={{
            position: 'absolute', top: 12, right: 14, zIndex: 2,
            background: 'none', border: 'none', cursor: 'pointer',
            color: '#64748b', fontSize: 18, lineHeight: 1, padding: '4px 6px',
          }}
          onMouseEnter={e => { e.currentTarget.style.color = '#F0C010' }}
          onMouseLeave={e => { e.currentTarget.style.color = '#64748b' }}
        >
          ✕
        </button>
        <PanelCorners />

        <div style={{ padding: '36px 40px 28px', textAlign: 'center' }}>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 320, damping: 18 }}
            style={{
              width: 64, height: 64, borderRadius: '50%',
              background: 'rgba(240,192,16,0.12)',
              border: '3px solid #F0C010',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px',
              boxShadow: '0 0 24px rgba(240,192,16,0.4)',
            }}
          >
            <span style={{ fontSize: 28 }}>⬆</span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{ fontSize: 11, color: '#F0C010', letterSpacing: '0.25em', margin: '0 0 8px' }}
          >
            LEVEL UP
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28 }}
            style={{ fontSize: 26, fontWeight: 800, color: '#ffffff', margin: '0 0 6px', letterSpacing: '0.04em' }}
          >
            {levelLabel}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.38 }}
            style={{ fontSize: 11, color: '#90c4de', letterSpacing: '0.12em', margin: 0 }}
          >
            {subtitle}
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.48, duration: 0.35 }}
          style={{ borderTop: '1px solid rgba(240,192,16,0.15)', padding: '16px 28px 24px' }}
        >
          <p style={{ fontSize: 10, color: '#64748b', letterSpacing: '0.14em', margin: '0 0 10px', textAlign: 'left', opacity: 0.55 }}>
            {completedLabel}
          </p>
          <div style={{ marginBottom: showNewMissions ? 16 : 0, opacity: 0.7 }}>
            <QuestList sections={completedSections} isDone={isDone} gold />
          </div>
          {showNewMissions && newSections && (
            <>
              <p style={{ fontSize: 10, color: '#64748b', letterSpacing: '0.14em', margin: '0 0 14px', textAlign: 'left' }}>
                NEW MISSIONS
              </p>
              <QuestList sections={newSections} isDone={isDone} gold />
            </>
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

function JourneyPanel({
  title,
  gold,
  collapsed,
  onToggleCollapse,
  onDismiss,
  pct,
  completedCount,
  total,
  children,
  accent,
  layoutId,
  enterDelay = 0,
}) {
  const borderColor = gold ? 'rgba(240,192,16,0.35)' : 'rgba(34,211,238,0.35)'
  const cornerColor = gold ? '#F0C010' : '#22d3ee'

  return (
    <motion.aside
      role="complementary"
      aria-label="Portfolio navigation checklist"
      layout
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ delay: enterDelay, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'fixed', top: 64, right: 20, zIndex: 500,
        width: collapsed ? 'auto' : 300,
        fontFamily: 'monospace',
      }}
    >
      <motion.div
        layoutId={layoutId}
        transition={{ type: 'spring', stiffness: 380, damping: 34 }}
        style={{
          background: 'rgba(2,6,23,0.97)',
          border: `1px solid ${borderColor}`,
          borderRadius: 4,
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <PanelCorners color={cornerColor} size={8} stroke={2} />

        <div style={{
          display: 'flex', alignItems: 'center', padding: '10px 14px',
          borderBottom: `1px solid ${gold ? 'rgba(240,192,16,0.12)' : 'rgba(34,211,238,0.12)'}`,
          gap: 8,
        }}>
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-expanded={!collapsed}
            style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', padding: 0, flex: 1, textAlign: 'left' }}
          >
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: completedCount === total && total > 0 ? '#4ade80' : accent }} />
            <span style={{ fontSize: 10, letterSpacing: '0.16em', fontWeight: 700, color: gold ? '#F0C010' : '#f1f5f9' }}>
              {title}
            </span>
            <span style={{ fontSize: 10, color: '#475569', marginLeft: 2 }}>{collapsed ? '▼' : '▲'}</span>
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569', fontSize: 13, padding: '0 2px', lineHeight: 1 }}
            onMouseEnter={e => { e.currentTarget.style.color = '#f1f5f9' }}
            onMouseLeave={e => { e.currentTarget.style.color = '#475569' }}
          >✕</button>
        </div>

        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              style={{ overflow: 'hidden' }}
            >
              <div style={{ padding: '12px 14px 10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
                  <span style={{ fontSize: 10, color: '#64748b', letterSpacing: '0.1em' }}>SCAN PROGRESS</span>
                  <span style={{ fontSize: 10, color: gold ? '#F0C010' : '#22d3ee', letterSpacing: '0.08em' }}>{pct}%</span>
                </div>
                <div role="progressbar" aria-valuenow={completedCount} aria-valuemin={0} aria-valuemax={total}
                  style={{ height: 3, background: gold ? 'rgba(240,192,16,0.1)' : 'rgba(34,211,238,0.1)', borderRadius: 1, overflow: 'hidden' }}>
                  <motion.div animate={{ width: `${pct}%` }} transition={{ duration: 0.4 }}
                    style={{ height: '100%', background: gold ? '#F0C010' : '#22d3ee', borderRadius: 1 }} />
                </div>
              </div>
              <div style={{ height: 1, background: gold ? 'rgba(240,192,16,0.1)' : 'rgba(34,211,238,0.1)', margin: '0 14px' }} />
              <div style={{ padding: '10px 14px 12px' }}>
                {children}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.aside>
  )
}

export default function QuestTracker({ journey2Sections, accent = '#38bdf8' }) {
  const navigate = useNavigate()
  const location = useLocation()
  const onHome = location.pathname === '/'

  const [phase, setPhase] = useState(getJourneyPhase)
  const [demoDone, setDemoDone] = useState(isDemoComplete)
  const [panelActive, setPanelActive] = useState(isJourney2PanelActive)
  const [visited, setVisited] = useState(loadJourney2Visited)
  const [j1Collapsed, setJ1Collapsed] = useState(false)
  const [j2Collapsed, setJ2Collapsed] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [showLevelUp, setShowLevelUp] = useState(
    () => getJourneyPhase() === 2 && !isJourney2PanelActive(),
  )
  const [showLevel3, setShowLevel3] = useState(
    () => getJourneyPhase() === 3 && !isLevel3PopupDismissed(),
  )

  const showJourney1Panel = phase === 1 && !showLevelUp && !showLevel3 && !dismissed
  const showJourney2Panel = phase >= 2 && panelActive && !showLevelUp && !showLevel3 && !dismissed

  useEffect(() => {
    const sync = () => {
      setPhase(getJourneyPhase())
      setDemoDone(isDemoComplete())
      setPanelActive(isJourney2PanelActive())
      setVisited(loadJourney2Visited())
    }
    sync()
    window.addEventListener('journey-level-up', sync)
    window.addEventListener('journey-level-3', sync)
    window.addEventListener('journey-level-3-dismissed', sync)
    window.addEventListener('journey-visited', sync)
    window.addEventListener('journey-panel-active', sync)
    return () => {
      window.removeEventListener('journey-level-up', sync)
      window.removeEventListener('journey-level-3', sync)
      window.removeEventListener('journey-level-3-dismissed', sync)
      window.removeEventListener('journey-visited', sync)
      window.removeEventListener('journey-panel-active', sync)
    }
  }, [location.pathname])

  useEffect(() => {
    const onLevelUp = () => {
      setPhase(2)
      setDemoDone(true)
      if (!isJourney2PanelActive()) {
        setTimeout(() => setShowLevelUp(true), 200)
      }
    }
    window.addEventListener('journey-level-up', onLevelUp)
    return () => window.removeEventListener('journey-level-up', onLevelUp)
  }, [])

  useEffect(() => {
    const onLevel3 = () => {
      setPhase(3)
      if (!isLevel3PopupDismissed()) {
        setTimeout(() => setShowLevel3(true), 200)
      }
    }
    window.addEventListener('journey-level-3', onLevel3)
    return () => window.removeEventListener('journey-level-3', onLevel3)
  }, [])

  useEffect(() => {
    if (phase !== 2 || showLevelUp || showLevel3) return
    if (getJourneyPhase() >= 3 || isLevel3PopupDismissed()) return

    const allDone = journey2Sections.every(section => visited[section.id])
    if (allDone) unlockJourney3()
  }, [phase, showLevelUp, showLevel3, visited, journey2Sections])

  useEffect(() => {
    if (phase !== 2 || !onHome) return undefined

    const attached = new Set()
    const observers = []

    const syncObservers = () => {
      journey2Sections.forEach(({ id, observeTarget, threshold = 0.2, rootMargin = '0px' }) => {
        if (attached.has(id)) return
        const el = document.getElementById(observeTarget || id)
        if (!el) return
        attached.add(id)
        const markIfVisible = () => {
          const rect = el.getBoundingClientRect()
          if (rect.height <= 0) return
          const visible = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0)
          if (visible / rect.height >= threshold) {
            markJourney2Visited(id)
            setVisited(prev => ({ ...prev, [id]: true }))
          }
        }
        const obs = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              markJourney2Visited(id)
              setVisited(prev => ({ ...prev, [id]: true }))
            }
          },
          { threshold, rootMargin },
        )
        obs.observe(el)
        markIfVisible()
        observers.push(obs)
      })
    }

    syncObservers()
    const interval = setInterval(syncObservers, 300)
    window.addEventListener('portfolio-booted', syncObservers)
    return () => {
      clearInterval(interval)
      window.removeEventListener('portfolio-booted', syncObservers)
      observers.forEach(o => o.disconnect())
    }
  }, [phase, onHome, journey2Sections])

  useEffect(() => {
    const scrollTo = location.state?.scrollTo
    if (!scrollTo || !onHome) return
    const t = setTimeout(() => {
      document.getElementById(scrollTo)?.scrollIntoView({ behavior: 'smooth' })
    }, 120)
    return () => clearTimeout(t)
  }, [location.state, onHome])

  const isDone = (section) => {
    if (section.id === 'sec-demo') return demoDone
    return !!visited[section.id]
  }

  const journey1Count = JOURNEY_1_TASKS.filter(isDone).length
  const journey2Count = journey2Sections.filter(isDone).length
  const journey2Pct = Math.round((journey2Count / journey2Sections.length) * 100)

  const handleLevelUpClose = () => {
    setShowLevelUp(false)
    activateJourney2Panel()
    setPanelActive(true)
    setJ2Collapsed(false)
  }

  const handleLevel3Close = () => {
    setShowLevel3(false)
    dismissLevel3Popup()
  }

  const handleQuestClick = (section) => {
    if (section.href) {
      navigate(section.href)
      return
    }
    if (!onHome) {
      navigate('/', { state: { scrollTo: section.id } })
      return
    }
    document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const journey1Delay = onHome ? 2.2 : 0.35

  return (
    <LayoutGroup id="journey-quests">
      <AnimatePresence mode="popLayout">
        {showLevelUp && (
          <LevelUpPopup
            key="level-up-2"
            levelLabel="LV.2 UNLOCKED"
            subtitle="JOURNEY 2 — EXPLORE THE PORTFOLIO"
            completedLabel="JOURNEY 1 COMPLETE"
            completedSections={[{ id: 'sec-demo', label: 'Play Demo' }]}
            newSections={journey2Sections}
            isDone={isDone}
            onClose={handleLevelUpClose}
          />
        )}
        {showLevel3 && (
          <LevelUpPopup
            key="level-up-3"
            levelLabel="LV.3 UNLOCKED"
            subtitle="ALL SECTORS SCANNED : PORTFOLIO COMPLETE"
            completedLabel="JOURNEY 2 COMPLETE"
            completedSections={journey2Sections}
            isDone={() => true}
            onClose={handleLevel3Close}
            showNewMissions={false}
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {showJourney1Panel && (
          <JourneyPanel
            key="journey-1"
            title="JOURNEY 1"
            gold={false}
            collapsed={j1Collapsed}
            onToggleCollapse={() => setJ1Collapsed(c => !c)}
            onDismiss={() => setDismissed(true)}
            pct={Math.round((journey1Count / JOURNEY_1_TASKS.length) * 100)}
            completedCount={journey1Count}
            total={JOURNEY_1_TASKS.length}
            accent={accent}
            enterDelay={journey1Delay}
          >
            <QuestList sections={JOURNEY_1_TASKS} isDone={isDone} onQuestClick={handleQuestClick} />
          </JourneyPanel>
        )}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {showJourney2Panel && (
          <JourneyPanel
            key="journey-2"
            title="JOURNEY 2"
            gold
            collapsed={j2Collapsed}
            onToggleCollapse={() => setJ2Collapsed(c => !c)}
            onDismiss={() => setDismissed(true)}
            pct={journey2Pct}
            completedCount={journey2Count}
            total={journey2Sections.length}
            accent={accent}
            layoutId="journey-panel"
          >
            <QuestList sections={journey2Sections} isDone={isDone} onQuestClick={handleQuestClick} gold />
          </JourneyPanel>
        )}
      </AnimatePresence>
    </LayoutGroup>
  )
}
