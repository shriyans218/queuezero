import { deriveZones } from '../lib/placesData'
// Generates realistic live crowd data based on any venue

export function generateVenueData(venue) {
  const cap = venue.capacity || 50000
  const occupancy = Math.floor(cap * (0.75 + Math.random() * 0.2))
  const pct = Math.round((occupancy / cap) * 100)

  const crowdLevel = (base) => {
    const v = Math.min(100, Math.max(0, base + Math.floor(Math.random() * 10) - 5))
    if (v < 65) return { crowd: v, level: 'low' }
    if (v < 82) return { crowd: v, level: 'medium' }
    return { crowd: v, level: 'high' }
  }

  return {
    venue: {
      name: venue.name,
      address: venue.address,
      lat: venue.lat,
      lng: venue.lng,
      placeId: venue.placeId,
      capacity: cap,
      occupancy,
      occupancyPct: pct,
    },
    zones: deriveZones(null, cap),
    waitPoints: [
      { id: 'fc-n',  label: 'Food Court — North', icon: '🍔', category: 'food',    wait: rand(5,20),  capacity: 200, current: rand(100,190) },
      { id: 'fc-s',  label: 'Food Court — South', icon: '🍕', category: 'food',    wait: rand(3,12),  capacity: 200, current: rand(80,160)  },
      { id: 'snk-e', label: 'Snack Bar — East',   icon: '🥤', category: 'food',    wait: rand(8,25),  capacity: 100, current: rand(60,98)   },
      { id: 'snk-w', label: 'Snack Bar — West',   icon: '🍺', category: 'food',    wait: rand(2,10),  capacity: 100, current: rand(30,80)   },
      { id: 'wc-a',  label: 'Restroom Block A',   icon: '🚻', category: 'restroom',wait: rand(3,15),  capacity: 50,  current: rand(15,48)   },
      { id: 'wc-b',  label: 'Restroom Block B',   icon: '🚻', category: 'restroom',wait: rand(0,5),   capacity: 50,  current: rand(5,25)    },
      { id: 'wc-c',  label: 'Restroom Block C',   icon: '🚻', category: 'restroom',wait: rand(5,20),  capacity: 50,  current: rand(30,49)   },
      { id: 'merch', label: 'Merchandise Store',  icon: '👕', category: 'merch',   wait: rand(2,12),  capacity: 80,  current: rand(20,70)   },
      { id: 'aid',   label: 'First Aid Centre',   icon: '🏥', category: 'medical', wait: 0,           capacity: 20,  current: rand(0,5)     },
      { id: 'park-a',label: 'Parking Zone A',     icon: '🅿️', category: 'parking', wait: rand(10,30), capacity: 500, current: rand(350,490) },
      { id: 'park-b',label: 'Parking Zone B',     icon: '🅿️', category: 'parking', wait: rand(5,15),  capacity: 500, current: rand(250,420) },
      { id: 'park-c',label: 'Parking Zone C',     icon: '🅿️', category: 'parking', wait: rand(1,8),   capacity: 500, current: rand(100,280) },
    ],
    alerts: [
      { id: 'a1', type: 'info',    title: 'Gates now open',         body: 'All entry gates open. North exit has lightest crowd.',                      time: now(), read: false },
      { id: 'a2', type: 'warn',    title: 'East Stand — busy',      body: 'East Stand nearing capacity. Please use North or West seating areas.',      time: now(-5), read: false },
      { id: 'a3', type: 'success', title: '20% off food — 30 mins', body: 'Flash deal active at all food courts for the next 30 minutes. Grab a bite!', time: now(-10), read: true },
      { id: 'a4', type: 'danger',  title: 'Parking A — almost full',body: 'Parking Zone A at 95% capacity. Try Zone C (short wait).',                  time: now(-15), read: true },
    ],
  }
}

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min }
function now(offsetMins = 0) {
  const d = new Date(Date.now() + offsetMins * 60000)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export const GEMINI_SYSTEM_PROMPT = (venue, data) => `You are QueueZero AI, a real-time stadium assistant for ${venue.name}. 

VENUE: ${venue.name} | Capacity: ${venue.capacity?.toLocaleString()} | Current occupancy: ${data.venue.occupancyPct}%

WAIT TIMES RIGHT NOW:
${data.waitPoints.map(p => `- ${p.label}: ${p.wait === 0 ? 'No wait' : p.wait + ' min'}`).join('\n')}

CROWD ZONES:
${data.zones.filter(z => z.id !== 'pitch').map(z => `- ${z.label}: ${z.crowd}% full (${z.level.toUpperCase()})`).join('\n')}

Give concise, data-driven answers in 2-3 sentences. Always recommend the least-crowded option.`
