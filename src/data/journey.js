export const JOURNEY_1_TASKS = [
  { id: 'sec-demo', label: 'Watch Demo', href: '/video' },
]

export const JOURNEY_2_SECTIONS = [
  { id: 'sec-hero', label: 'Operator Profile' },
  { id: 'sec-experience', label: 'XP Earned' },
  { id: 'sec-education', label: 'Education Training' },
  {
    id: 'sec-skills',
    label: 'Capabilities',
    observeTarget: 'sec-skills-cards',
    threshold: 0.45,
    rootMargin: '0px 0px -15% 0px',
  },
]

export const JOURNEY_VERSION = '6'

export function initJourneyStorage() {
  if (localStorage.getItem('journeyVersion') === JOURNEY_VERSION) return
  localStorage.removeItem('journeyPhase')
  localStorage.removeItem('demoComplete')
  localStorage.removeItem('demoViewed')
  localStorage.removeItem('level2Unlocked')
  localStorage.removeItem('journey2Visited')
  localStorage.removeItem('journey2PanelActive')
  localStorage.removeItem('level3PopupDismissed')
  sessionStorage.removeItem('showJourney2Hint')
  localStorage.setItem('journeyVersion', JOURNEY_VERSION)
}

export function getJourneyPhase() {
  const phase = localStorage.getItem('journeyPhase')
  if (phase === '3') return 3
  if (phase === '2') return 2
  return 1
}

export function isDemoComplete() {
  return localStorage.getItem('demoComplete') === 'true'
}

export function loadJourney2Visited() {
  try {
    const raw = localStorage.getItem('journey2Visited')
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function markJourney2Visited(id) {
  const visited = loadJourney2Visited()
  if (visited[id]) return
  visited[id] = true
  localStorage.setItem('journey2Visited', JSON.stringify(visited))
  window.dispatchEvent(new CustomEvent('journey-visited', { detail: { id } }))
}

export function isJourney2PanelActive() {
  return localStorage.getItem('journey2PanelActive') === 'true'
}

export function activateJourney2Panel() {
  localStorage.setItem('journey2PanelActive', 'true')
  window.dispatchEvent(new Event('journey-panel-active'))
}

export function unlockJourney2() {
  localStorage.setItem('journeyPhase', '2')
  localStorage.setItem('demoComplete', 'true')
  window.dispatchEvent(new Event('journey-level-up'))
}

export function isLevel3PopupDismissed() {
  return localStorage.getItem('level3PopupDismissed') === 'true'
}

export function dismissLevel3Popup() {
  localStorage.setItem('level3PopupDismissed', 'true')
  window.dispatchEvent(new Event('journey-level-3-dismissed'))
}

export function unlockJourney3() {
  if (getJourneyPhase() >= 3) return
  localStorage.setItem('journeyPhase', '3')
  window.dispatchEvent(new Event('journey-level-3'))
}
