import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import StadiumPicker from './components/StadiumPicker'
import CrowdHeatmap from './components/CrowdHeatmap'
import WaitTimeTracker from './components/WaitTimeTracker'
import GeminiChat from './components/GeminiChat'
import ExitPlanner from './components/ExitPlanner'
import AlertCentre from './components/AlertCentre'
import { generateVenueData } from './data/venueData'
import { trackVenueSelected, trackPageView } from './lib/analytics'
import { fetchVenueBusyness, deriveZones } from './lib/placesData'

const PAGE_META = {
  '/':       { title: 'Live Crowd Map',  sub: 'Google Places busyness · satellite view' },
  '/waits':  { title: 'Wait Times',      sub: 'Live queues · 30s refresh' },
  '/chat':   { title: 'AI Assistant',    sub: 'Gemini · venue-aware' },
  '/exit':   { title: 'Exit Planner',    sub: 'Google Maps routing' },
  '/alerts': { title: 'Alerts',          sub: 'Firebase notifications' },
}

export default function App() {
  const [venue, setVenue]         = useState(null)
  const [venueData, setVenueData] = useState(null)
  const [busyness, setBusyness]   = useState(null)
  const [dataSource, setDataSource] = useState('estimated')

  async function handleVenueSelect(v) {
    trackVenueSelected(v.name, v.sport)
    const data = generateVenueData(v)
    setVenue(v)
    setVenueData(data)
    // Immediately try to fetch real busyness
    fetchRealBusyness(v, data)
  }

  async function fetchRealBusyness(v, baseData) {
    if (!v.placeId) return
    const real = await fetchVenueBusyness(v.placeId)
    if (real?.busyness != null) {
      setBusyness(real.busyness)
      setDataSource('google-places')
      const realZones = deriveZones(real.busyness, v.capacity)
      setVenueData(prev => ({ ...prev, zones: realZones, venue: { ...prev.venue, occupancyPct: real.busyness } }))
    } else {
      setDataSource('time-estimated')
    }
  }

  // Refresh busyness every 60s (Places API rate limit friendly)
  useEffect(() => {
    if (!venue) return
    const t = setInterval(() => fetchRealBusyness(venue, venueData), 60000)
    return () => clearInterval(t)
  }, [venue])

  if (!venue) return <StadiumPicker onSelect={handleVenueSelect} />

  const path = window.location.pathname
  const meta = PAGE_META[path] || PAGE_META['/']
  const unreadAlerts = venueData?.alerts?.filter(a => !a.read).length || 0

  return (
    <div className="min-h-screen bg-void">
      <Navbar alertCount={unreadAlerts} eventName={venue?.eventName} />

      <div className="pt-14">
        <div className="max-w-5xl mx-auto px-4 py-4 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display font-bold text-bright text-lg leading-none">{meta.title}</h1>
              <p className="text-muted text-xs mt-1">{meta.sub}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <button onClick={() => { setVenue(null); setVenueData(null) }} className="text-right group">
                <p className="text-muted text-[10px] font-mono uppercase tracking-wider group-hover:text-accent transition-colors">Venue ↩</p>
                <p className="text-text text-xs font-medium truncate max-w-[160px] group-hover:text-accent transition-colors">{venue.eventName || venue.name}</p>
              </button>
              <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded-full border ${dataSource === 'google-places' ? 'text-accent border-accent/30 bg-accent/5' : 'text-muted border-border'}`}>
                {dataSource === 'google-places' ? '● Google Places live' : '● time-estimated'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 py-4 pb-24">
        <Routes>
          <Route path="/"       element={<CrowdHeatmap zones={venueData?.zones} venue={venueData?.venue} dataSource={dataSource} />} />
          <Route path="/waits"  element={<WaitTimeTracker initialPoints={venueData?.waitPoints} />} />
          <Route path="/chat"   element={<GeminiChat venue={venue} venueData={venueData} />} />
          <Route path="/exit"   element={<ExitPlanner venue={venue} />} />
          <Route path="/alerts" element={<AlertCentre initialAlerts={venueData?.alerts} />} />
        </Routes>
      </main>
    </div>
  )
}
