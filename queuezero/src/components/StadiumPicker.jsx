import { useState, useEffect, useRef } from 'react'
import { Search, MapPin, Users, ChevronRight, Loader } from 'lucide-react'
import clsx from 'clsx'

const SPORTS = ['Cricket','Football','Basketball','Tennis','Rugby','Athletics','Hockey','F1','Baseball','Any sport']

const POPULAR = [
  { name: 'Narendra Modi Stadium',    address: 'Ahmedabad, India',       lat: 23.0900, lng: 72.0849, capacity: 132000, sport: 'Cricket'    },
  { name: 'Eden Gardens',             address: 'Kolkata, India',          lat: 22.5645, lng: 88.3433, capacity: 66349,  sport: 'Cricket'    },
  { name: 'Wembley Stadium',          address: 'London, UK',              lat: 51.5560, lng: -0.2795, capacity: 90000,  sport: 'Football'   },
  { name: 'Camp Nou',                 address: 'Barcelona, Spain',        lat: 41.3809, lng: 2.1228,  capacity: 99354,  sport: 'Football'   },
  { name: 'Melbourne Cricket Ground', address: 'Melbourne, Australia',    lat: -37.8200,lng: 144.9834,capacity: 100024, sport: 'Cricket'    },
  { name: 'Madison Square Garden',    address: 'New York, USA',           lat: 40.7505, lng: -73.9934,capacity: 20789,  sport: 'Basketball' },
  { name: 'Allianz Arena',            address: 'Munich, Germany',         lat: 48.2188, lng: 11.6248, capacity: 75000,  sport: 'Football'   },
  { name: 'M. Chinnaswamy Stadium',   address: 'Bengaluru, India',        lat: 12.9793, lng: 77.5996, capacity: 40000,  sport: 'Cricket'    },
]

export default function StadiumPicker({ onSelect }) {
  const [query, setQuery]         = useState('')
  const [results, setResults]     = useState([])
  const [loading, setLoading]     = useState(false)
  const [sport, setSport]         = useState('')
  const [eventName, setEventName] = useState('')
  const [step, setStep]           = useState(1) // 1=pick venue, 2=event details
  const [selectedVenue, setSelectedVenue] = useState(null)
  const mapsReady = window.__GMAP_READY__
  const serviceRef = useRef(null)

  useEffect(() => {
    if (!mapsReady) {
      const h = () => { if (window.google) serviceRef.current = new window.google.maps.places.PlacesService(document.createElement('div')) }
      window.addEventListener('google-maps-ready', h)
      return () => window.removeEventListener('google-maps-ready', h)
    }
    if (window.google) serviceRef.current = new window.google.maps.places.PlacesService(document.createElement('div'))
  }, [mapsReady])

  function search(q) {
    setQuery(q)
    if (!q.trim() || !serviceRef.current) { setResults([]); return }
    setLoading(true)
    serviceRef.current.textSearch({ query: q + ' stadium arena', types: ['stadium'] }, (res, status) => {
      setLoading(false)
      if (status === window.google.maps.places.PlacesServiceStatus.OK && res) {
        setResults(res.slice(0, 6).map(p => ({
          name: p.name, address: p.formatted_address,
          lat: p.geometry.location.lat(), lng: p.geometry.location.lng(),
          placeId: p.place_id, capacity: null,
        })))
      } else setResults([])
    })
  }

  function pickVenue(v) { setSelectedVenue(v); setStep(2) }

  function confirm() {
    onSelect({ ...selectedVenue, sport, eventName: eventName || `${sport || 'Live'} Event` })
  }

  if (step === 2 && selectedVenue) return (
    <div className="min-h-screen bg-void flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md">
        <button onClick={() => setStep(1)} className="text-muted text-sm mb-6 hover:text-accent transition-colors">← Back</button>
        <div className="bg-panel border border-border rounded-2xl p-5 mb-4">
          <p className="text-muted text-xs mb-1">Selected venue</p>
          <p className="text-bright font-display font-bold text-lg">{selectedVenue.name}</p>
          <p className="text-muted text-xs">{selectedVenue.address}</p>
        </div>
        <div className="flex flex-col gap-3">
          <div>
            <p className="text-muted text-xs mb-2 font-mono uppercase tracking-wider">Sport / Event Type</p>
            <div className="flex flex-wrap gap-2">
              {SPORTS.map(s => (
                <button key={s} onClick={() => setSport(s)}
                  className={clsx('px-3 py-1.5 rounded-full text-xs border transition-all',
                    sport === s ? 'bg-accent text-void border-accent font-semibold' : 'text-muted border-border hover:border-accent/40'
                  )}>{s}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-muted text-xs mb-2 font-mono uppercase tracking-wider">Event Name (optional)</p>
            <input type="text" value={eventName} onChange={e => setEventName(e.target.value)}
              placeholder={`e.g. ${sport || 'Cricket'} World Cup Final`}
              className="w-full bg-panel border border-border rounded-xl px-4 py-3 text-text text-sm outline-none focus:border-accent/50 transition-colors placeholder:text-muted" />
          </div>
          <button onClick={confirm}
            className="w-full py-4 rounded-2xl bg-accent text-void font-display font-bold text-base hover:bg-accent-dim transition-colors mt-2">
            Enter Stadium →
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-void flex flex-col">
      <div className="flex flex-col items-center justify-center pt-14 pb-8 px-4 text-center">
        <div className="w-14 h-14 rounded-2xl bg-accent flex items-center justify-center mb-4">
          <span className="font-display font-black text-void text-3xl">Q</span>
        </div>
        <h1 className="font-display font-bold text-bright text-4xl mb-2">QueueZero</h1>
        <p className="text-muted text-sm max-w-xs">Real-time crowd intelligence for any stadium, any sport, anywhere.</p>
      </div>

      <div className="px-4 max-w-lg mx-auto w-full">
        <div className={clsx('flex items-center gap-3 bg-panel border rounded-2xl px-4 py-3 transition-all', query ? 'border-accent/50' : 'border-border')}>
          {loading ? <Loader size={18} className="text-muted animate-spin flex-shrink-0" /> : <Search size={18} className="text-muted flex-shrink-0" />}
          <input type="text" value={query} onChange={e => search(e.target.value)}
            placeholder="Search any stadium worldwide..." aria-label="Search for a stadium" role="searchbox"
            className="flex-1 bg-transparent text-text text-base outline-none placeholder:text-muted" />
          {query && <button onClick={() => { setQuery(''); setResults([]) }} className="text-muted text-lg">×</button>}
        </div>

        {!mapsReady && <p className="text-muted text-xs text-center mt-2">Add <code className="text-accent">VITE_GOOGLE_MAPS_API_KEY</code> for live search</p>}

        {results.length > 0 && (
          <div className="mt-2 bg-panel border border-border rounded-2xl overflow-hidden">
            {results.map((r, i) => (
              <button key={i} onClick={() => pickVenue(r)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-surface transition-colors border-b border-border last:border-0 text-left">
                <MapPin size={15} className="text-accent flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-bright text-sm font-medium truncate">{r.name}</p>
                  <p className="text-muted text-xs truncate">{r.address}</p>
                </div>
                <ChevronRight size={14} className="text-muted flex-shrink-0" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="px-4 max-w-lg mx-auto w-full mt-6">
        <p className="text-muted text-xs font-mono uppercase tracking-wider mb-3">Popular venues</p>
        <div className="flex flex-col gap-2">
          {POPULAR.map(v => (
            <button key={v.name} onClick={() => pickVenue(v)}
              className="flex items-center gap-3 bg-panel border border-border rounded-2xl px-4 py-3 hover:border-accent/40 transition-all text-left">
              <div className="w-9 h-9 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0">
                <Users size={15} className="text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-bright text-sm font-medium">{v.name}</p>
                <p className="text-muted text-xs">{v.address} · {v.capacity?.toLocaleString()} cap · <span className="text-accent/70">{v.sport}</span></p>
              </div>
              <ChevronRight size={14} className="text-muted" />
            </button>
          ))}
        </div>
      </div>
      <p className="text-muted text-xs text-center mt-8 mb-6">Google Maps · Firebase · Gemini AI</p>
    </div>
  )
}
