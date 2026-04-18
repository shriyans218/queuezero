import { useState, useEffect, useRef } from 'react'
import { subscribeWaitTimes } from '../lib/firebase'

const LEVEL_COLOR = {
  low:    { bg: 'bg-accent/10 border-accent/30',  text: 'text-accent',  label: 'Low'    },
  medium: { bg: 'bg-warn/10  border-warn/30',     text: 'text-warn',    label: 'Medium' },
  high:   { bg: 'bg-danger/10 border-danger/30',  text: 'text-danger',  label: 'High'   },
}

function crowdLevel(pct) {
  if (pct < 65) return 'low'
  if (pct < 83) return 'medium'
  return 'high'
}

export default function CrowdHeatmap({ zones: propZones, venue: propVenue, dataSource }) {
  const [zones, setZones]   = useState(propZones || [])
  const [selected, setSelected] = useState(null)
  const [tick, setTick]     = useState(0)
  const mapRef              = useRef(null)
  const gMapRef             = useRef(null)
  const markersRef          = useRef([])
  const mapsReady           = window.__GMAP_READY__

  useEffect(() => { if (propZones?.length) setZones(propZones) }, [propZones])
  useEffect(() => {
    const t = setInterval(() => {
      setZones(prev => prev.map(z => ({
        ...z,
        crowd: z.id === 'pitch' ? 0 : Math.min(100, Math.max(0, z.crowd + Math.floor(Math.random() * 5) - 2))
      })))
      setTick(x => x + 1)
    }, 5000)
    return () => clearInterval(t)
  }, [])

  // Init Google Map with satellite view of actual stadium
  useEffect(() => {
    if (!mapsReady || !mapRef.current || !window.google || !propVenue) return
    const lat = propVenue.lat || 12.9793
    const lng = propVenue.lng || 77.5996
    const map = new window.google.maps.Map(mapRef.current, {
      center: { lat, lng },
      zoom: 17,
      mapTypeId: 'satellite',
      tilt: 0,
      disableDefaultUI: false,
      mapTypeControl: false,
      fullscreenControl: false,
    })
    gMapRef.current = map

    // Clear old markers
    markersRef.current.forEach(m => m.setMap(null))
    markersRef.current = []

    // Place crowd zone markers on real map
    const offsets = {
      north: { lat: 0.0008,  lng: 0 },
      south: { lat: -0.0008, lng: 0 },
      east:  { lat: 0,       lng: 0.0012 },
      west:  { lat: 0,       lng: -0.0012 },
      vip:   { lat: 0.0003,  lng: 0 },
      'food-n': { lat: 0.0006, lng: -0.0004 },
      'food-s': { lat: -0.0006, lng: 0.0004 },
    }

    zones.filter(z => z.id !== 'pitch').forEach(zone => {
      const off = offsets[zone.id] || { lat: 0, lng: 0 }
      const level = crowdLevel(zone.crowd)
      const color = level === 'low' ? '#00e5a0' : level === 'medium' ? '#f59e0b' : '#ef4444'
      const marker = new window.google.maps.Marker({
        position: { lat: lat + off.lat, lng: lng + off.lng },
        map,
        title: zone.label,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 18,
          fillColor: color,
          fillOpacity: 0.85,
          strokeColor: '#080b12',
          strokeWeight: 2,
        },
        label: { text: `${zone.crowd}%`, color: '#080b12', fontSize: '10px', fontWeight: 'bold' },
      })
      marker.addListener('click', () => setSelected(zone))
      markersRef.current.push(marker)
    })
  }, [mapsReady, propVenue, zones.length])

  // Update marker colors as crowd changes
  useEffect(() => {
    if (!markersRef.current.length) return
    zones.filter(z => z.id !== 'pitch').forEach((zone, i) => {
      const marker = markersRef.current[i]
      if (!marker) return
      const level = crowdLevel(zone.crowd)
      const color = level === 'low' ? '#00e5a0' : level === 'medium' ? '#f59e0b' : '#ef4444'
      marker.setIcon({ path: window.google.maps.SymbolPath.CIRCLE, scale: 18, fillColor: color, fillOpacity: 0.85, strokeColor: '#080b12', strokeWeight: 2 })
      marker.setLabel({ text: `${zone.crowd}%`, color: '#080b12', fontSize: '10px', fontWeight: 'bold' })
    })
  }, [zones])

  const occupancyPct = propVenue?.occupancyPct || 86

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Occupancy',   value: `${occupancyPct}%`, sub: `${(propVenue?.occupancy || 0).toLocaleString()} fans` },
          { label: 'Hotspot',     value: 'East',             sub: 'highest density zone' },
          { label: 'Next Update', value: `${5-(tick%5)}s`,   sub: 'auto-refresh' },
        ].map(({ label, value, sub }) => (
          <div key={label} className="bg-panel border border-border rounded-xl p-3">
            <p className="text-muted text-[11px] font-mono uppercase tracking-wider mb-1">{label}</p>
            <p className="text-bright font-display font-bold text-xl leading-none">{value}</p>
            <p className="text-muted text-xs mt-1">{sub}</p>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex gap-4 px-1">
        {Object.entries(LEVEL_COLOR).map(([k, v]) => (
          <div key={k} className="flex items-center gap-1.5">
            <span className={`w-3 h-3 rounded-full inline-block border ${v.bg}`} />
            <span className="text-muted text-xs">{v.label}</span>
          </div>
        ))}
        <span className="ml-auto text-muted text-xs font-mono">tap markers for details</span>
      </div>

      {/* Real Google Maps satellite view */}
      <div className="bg-panel border border-border rounded-2xl overflow-hidden">
        {mapsReady && propVenue ? (
          <div ref={mapRef} style={{ width: '100%', height: '340px' }} />
        ) : (
          <div style={{ height: '340px' }} className="flex flex-col items-center justify-center gap-3">
            <p className="text-muted text-sm">Add <code className="text-accent">VITE_GOOGLE_MAPS_API_KEY</code> to see live satellite map</p>
          </div>
        )}
      </div>

      {/* Zone list */}
      <div className="grid grid-cols-2 gap-2">
        {zones.filter(z => z.id !== 'pitch').map(zone => {
          const level = crowdLevel(zone.crowd)
          const { bg, text } = LEVEL_COLOR[level]
          return (
            <button key={zone.id} onClick={() => setSelected(z => z?.id === zone.id ? null : zone)}
              className={`border rounded-xl p-3 text-left transition-all ${bg}`}>
              <p className={`text-xs font-medium ${text}`}>{zone.label}</p>
              <p className={`font-display font-bold text-xl ${text}`}>{zone.crowd}%</p>
            </button>
          )
        })}
      </div>

      {selected && (
        <div className="bg-panel border border-border rounded-xl p-4 animate-fade-up" onClick={() => setSelected(null)}>
          <div className="flex justify-between mb-2">
            <span className="text-bright font-semibold">{selected.label}</span>
            <span className="text-muted text-xs">tap to close</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { l: 'Density', v: `${selected.crowd}%` },
              { l: 'Status',  v: crowdLevel(selected.crowd).toUpperCase() },
              { l: 'Trend',   v: selected.crowd > 80 ? '↑ Rising' : '↓ Easing' },
            ].map(({ l, v }) => (
              <div key={l}>
                <p className="text-muted text-[10px] uppercase">{l}</p>
                <p className="text-bright font-mono font-semibold text-sm">{v}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 justify-center">
        <span className="live-dot w-1.5 h-1.5 rounded-full bg-accent" />
        <span className="text-muted text-xs font-mono">Live satellite · crowd markers update every 5s</span>
      </div>
    </div>
  )
}
