import { BrowserRouter, Routes, Route } from 'react-router-dom'
import HUDConcept from './concepts/HUDConcept'
import VideoPage from './pages/VideoPage'
import QuestTracker from './components/QuestTracker'
import GameCursor from './components/GameCursor'
import { JOURNEY_2_SECTIONS, initJourneyStorage } from './data/journey'

initJourneyStorage()

export default function App() {
  return (
    <BrowserRouter>
      <GameCursor />
      <QuestTracker journey2Sections={JOURNEY_2_SECTIONS} accent="#38bdf8" />
      <Routes>
        <Route path="/" element={<HUDConcept />} />
        <Route path="/video" element={<VideoPage />} />
      </Routes>
    </BrowserRouter>
  )
}
