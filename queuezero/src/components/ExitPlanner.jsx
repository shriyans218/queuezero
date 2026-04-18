import { useState, useEffect, useRef } from 'react'
import { Navigation, Train, Car, Bus, RotateCcw, MapPin } from 'lucide-react'
import { trackExitNavigation } from '../lib/analytics'
import clsx from 'clsx'

const TRANSPORT = [
  { id: 'transit', label: 'Metro/Bus', Icon: Train },
  { id: 'driving', label: 'Cab/Car',   Icon: Car   },
  { id: 'walking', label: 'Walk',      Icon: Navigation },
  { id: 'bicycling',label: 'Bike',     Icon: Bus   },
]

const CROWD_COLOR = {
  low:    'text-accent border-accent/30 bg-accent/5',
  medium: 'text-warn  border-warn/30  bg-warn/5',
  high:   'text-danger border-danger/30 bg-danger/5',
}

export default function ExitPlanner({ venue }) {
  const [transport, setTransport]       = useState('transit')
  const [started, setStarted]           = useState(false)
  const [gettingLocation, setGetting]   = useState(false)
  const [duration, setDuration]         = useState(null)
  const mapRef     = useRef(null)
  const gMapRef    = useRef(null)
  const rendererRef= useRef(null)
  const mapsReady  = window.__GMAP_READY__

  const lat  = venue?.lat  || 12.9793
  const lng  = venue?.lng  || 77.5996
  const name = venue?.name || 'Stadium'

  useEffect(() => {
    if (!mapsReady || !mapRef.current || !window.google) return
    const map = new window.google.maps.Map(mapRef.current, {
      center: { lat, lng },
      zoom: 15,
      disableDefaultUI: false,
      styles: [
        { elementType: 'geometry', stylers: [{ color: '#0e1420' }] },
        { elementType: 'labels.text.fill', stylers: [{ color: '#c8d8ec' }] },
        { elementType: 'labels.text.stroke', stylers: [{ color: '#080b12' }] },
        { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1e2d45' }] },
        { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#080b12' }] },
        { featureType: 'poi', stylers: [{ visibility: 'off' }] },
      ],
    })
    new window.google.maps.Marker({
      position: { lat, lng }, map, title: name,
      icon: { path: window.google.maps.SymbolPath.CIRCLE, scale: 12, fillColor: '#00e5a0', fillOpacity: 1, strokeColor: '#080b12', strokeWeight: 2 },
    })
    gMapRef.current = map
  }, [mapsReady, lat, lng])

  function navigate() {
    if (!mapsReady || !window.google) {
      const mode = transport
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=${mode}`, '_blank')
      return
    }
    trackExitNavigation(transport)
    setGetting(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const origin = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setGetting(false)
        setStarted(true)
        if (rendererRef.current) rendererRef.current.setMap(null)
        const renderer = new window.google.maps.DirectionsRenderer({
          polylineOptions: { strokeColor: '#00e5a0', strokeWeight: 5, strokeOpacity: 0.9 },
        })
        renderer.setMap(gMapRef.current)
        rendererRef.current = renderer
        new window.google.maps.DirectionsService().route(
          { origin, destination: { lat, lng }, travelMode: window.google.maps.TravelMode[transport.toUpperCase()] },
          (result, status) => {
            if (status === 'OK') {
              renderer.setDirections(result)
              const leg = result.routes[0]?.legs[0]
              setDuration(leg?.duration?.text || null)
            }
          }
        )
      },
      () => {
        setGetting(false)
        window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=${transport}`, '_blank')
      }
    )
  }

  function reset() {
    if (rendererRef.current) rendererRef.current.setMap(null)
    setStarted(false)
    setDuration(null)
    gMapRef.current?.setCenter({ lat, lng })
    gMapRef.current?.setZoom(15)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-panel border border-accent/20 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-1">
          <MapPin size={15} className="text-accent" />
          <span className="text-bright font-semibold text-sm">{name}</span>
          <span className="ml-auto text-[10px] font-mono text-accent bg-accent/10 border border-accent/20 px-2 py-0.5 rounded-full">Google Maps Live</span>
        </div>
        <p className="text-muted text-xs">{venue?.address}</p>
        {duration && <p className="text-accent font-mono font-semibold text-sm mt-2">🕐 {duration} from your location</p>}
      </div>

      <div role="group" aria-label="Transport mode" className="grid grid-cols-4 gap-2">
        {TRANSPORT.map(({ id, label, Icon }) => (
          <button key={id} onClick={() => { setTransport(id); reset() }}
            className={clsx('flex flex-col items-center gap-1.5 py-3 rounded-xl border transition-all text-xs font-medium',
              transport === id ? 'border-accent/50 bg-accent/10 text-accent' : 'border-border text-muted hover:border-accent/30'
            )}>
            <Icon size={18} />{label}
          </button>
        ))}
      </div>

      <div className="bg-panel border border-border rounded-2xl overflow-hidden">
        {mapsReady
          ? <div ref={mapRef} style={{ width: '100%', height: '300px' }} />
          : <div style={{ height: '300px' }} className="flex flex-col items-center justify-center gap-2">
              <MapPin size={24} className="text-muted" />
              <p className="text-muted text-sm text-center px-4">Add <code className="text-accent">VITE_GOOGLE_MAPS_API_KEY</code> to enable the live map</p>
              <a href={`https://www.google.com/maps/search/${encodeURIComponent(name)}`} target="_blank" rel="noreferrer"
                className="text-accent text-xs border border-accent/30 px-3 py-1.5 rounded-full hover:bg-accent/10 transition-colors">
                Open in Google Maps →
              </a>
            </div>
        }
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { label: 'North Exit', crowd: 'low',    time: '~8 min'  },
          { label: 'South Exit', crowd: 'medium', time: '~12 min' },
          { label: 'East Exit',  crowd: 'high',   time: '~20 min' },
        ].map(({ label, crowd, time }) => (
          <div key={label} className={clsx('border rounded-xl p-3 text-center', CROWD_COLOR[crowd])}>
            <p className="text-[11px] font-mono font-medium">{label}</p>
            <p className="text-lg font-display font-bold mt-0.5">{time}</p>
            <p className="text-[10px] capitalize mt-0.5">{crowd}</p>
          </div>
        ))}
      </div>

      <button onClick={started ? reset : navigate} disabled={gettingLocation}
        className={clsx('w-full py-4 rounded-2xl font-display font-semibold text-base transition-all flex items-center justify-center gap-2',
          started ? 'bg-accent/10 text-accent border border-accent/40' : 'bg-accent text-void hover:bg-accent-dim'
        )}>
        {gettingLocation ? <><span className="animate-spin inline-block">⟳</span> Locating you...</>
          : started ? <><RotateCcw size={16} /> Reset</>
          : <><Navigation size={16} /> Get Directions to {name}</>}
      </button>
    </div>
  )
}
