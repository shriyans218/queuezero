// Mock stadium: "Arena One" — 50,000 capacity
export const VENUE = {
  name: 'Arena One',
  event: 'IPL 2026 — Final',
  capacity: 50000,
  occupancy: 43200,
  gates: ['Gate A', 'Gate B', 'Gate C', 'Gate D', 'Gate E', 'Gate F'],
}

export const ZONES = [
  { id: 'north-stand',   label: 'North Stand',   level: 'low',    crowd: 62,  x: 155, y: 30,  w: 190, h: 55 },
  { id: 'south-stand',   label: 'South Stand',   level: 'medium', crowd: 78,  x: 155, y: 315, w: 190, h: 55 },
  { id: 'east-stand',    label: 'East Stand',    level: 'high',   crowd: 94,  x: 340, y: 115, w: 60,  h: 170 },
  { id: 'west-stand',    label: 'West Stand',    level: 'medium', crowd: 81,  x: 100, y: 115, w: 60,  h: 170 },
  { id: 'vip-box',       label: 'VIP Box',       level: 'low',    crowd: 45,  x: 185, y: 120, w: 130, h: 40 },
  { id: 'pitch',         label: 'Playing Field', level: 'low',    crowd: 0,   x: 155, y: 165, w: 190, h: 70 },
  { id: 'food-court-n',  label: 'Food Court N',  level: 'high',   crowd: 89,  x: 155, y: 85,  w: 90,  h: 30 },
  { id: 'food-court-s',  label: 'Food Court S',  level: 'medium', crowd: 72,  x: 255, y: 285, w: 90,  h: 30 },
]

export const WAIT_POINTS = [
  { id: 'fc-north',   label: 'Food Court — North', icon: '🍔', wait: 14, capacity: 200, current: 178, category: 'food' },
  { id: 'fc-south',   label: 'Food Court — South', icon: '🍕', wait: 8,  capacity: 200, current: 144, category: 'food' },
  { id: 'fc-east',    label: 'Snack Bar — East',   icon: '🥤', wait: 22, capacity: 100, current: 97,  category: 'food' },
  { id: 'fc-west',    label: 'Snack Bar — West',   icon: '🍺', wait: 5,  capacity: 100, current: 61,  category: 'food' },
  { id: 'restroom-a', label: 'Restroom Block A',   icon: '🚻', wait: 11, capacity: 50,  current: 46,  category: 'restroom' },
  { id: 'restroom-b', label: 'Restroom Block B',   icon: '🚻', wait: 3,  capacity: 50,  current: 18,  category: 'restroom' },
  { id: 'restroom-c', label: 'Restroom Block C',   icon: '🚻', wait: 19, capacity: 50,  current: 49,  category: 'restroom' },
  { id: 'merch',      label: 'Merchandise Store',  icon: '👕', wait: 7,  capacity: 80,  current: 55,  category: 'merch' },
  { id: 'first-aid',  label: 'First Aid Centre',   icon: '🏥', wait: 0,  capacity: 20,  current: 3,   category: 'medical' },
  { id: 'parking-a',  label: 'Parking Zone A',     icon: '🅿️', wait: 25, capacity: 500, current: 487, category: 'parking' },
  { id: 'parking-b',  label: 'Parking Zone B',     icon: '🅿️', wait: 12, capacity: 500, current: 401, category: 'parking' },
  { id: 'parking-c',  label: 'Parking Zone C',     icon: '🅿️', wait: 4,  capacity: 500, current: 210, category: 'parking' },
]

export const EXIT_ROUTES = [
  {
    id: 'route-a',
    label: 'Gate A → Metro Station',
    via: 'North Concourse → Gate A → Underpass',
    duration: '8 min walk',
    crowd: 'low',
    recommended: true,
    transport: 'metro',
    distance: '650m',
  },
  {
    id: 'route-b',
    label: 'Gate C → Cab Pickup Zone',
    via: 'East Corridor → Gate C → Road 14',
    duration: '12 min walk',
    crowd: 'medium',
    recommended: false,
    transport: 'cab',
    distance: '1.1km',
  },
  {
    id: 'route-c',
    label: 'Gate E → Bus Terminal',
    via: 'South Exit → Gate E → Avenue Road',
    duration: '6 min walk',
    crowd: 'medium',
    recommended: false,
    transport: 'bus',
    distance: '450m',
  },
  {
    id: 'route-d',
    label: 'Gate F → Parking Zone C',
    via: 'West Corridor → Gate F → P-C',
    duration: '4 min walk',
    crowd: 'low',
    recommended: false,
    transport: 'car',
    distance: '300m',
  },
]

export const INITIAL_ALERTS = [
  {
    id: 'a1',
    type: 'info',
    title: 'Gate A now open',
    body: 'North exit gates opened. Expect light crowd — ideal time to leave.',
    time: '9:42 PM',
    read: false,
  },
  {
    id: 'a2',
    type: 'warn',
    title: 'Food Court North — long queue',
    body: 'Current wait: 14 min. Try Food Court South (8 min) instead.',
    time: '9:38 PM',
    read: false,
  },
  {
    id: 'a3',
    type: 'danger',
    title: 'East Stand — overcrowding',
    body: 'East Stand at 94% capacity. Stewards deployed. Please use alternative routes.',
    time: '9:30 PM',
    read: true,
  },
  {
    id: 'a4',
    type: 'success',
    title: 'Flash deal: 30% off merch',
    body: 'Last 20 minutes of the match — 30% off all team merchandise.',
    time: '9:25 PM',
    read: true,
  },
]

export const GEMINI_SYSTEM_PROMPT = `You are QueueZero AI, an intelligent stadium assistant for Arena One during the IPL 2026 Final. You have real-time access to the following live data:

CROWD DENSITY:
- North Stand: 62% full (LOW)
- South Stand: 78% full (MEDIUM)  
- East Stand: 94% full (HIGH — overcrowded)
- West Stand: 81% full (MEDIUM)
- VIP Box: 45% full (LOW)
- Food Court North: 89% — HIGH congestion
- Food Court South: 72% — MEDIUM congestion

WAIT TIMES:
- Food Court North: 14 min
- Food Court South: 8 min
- Snack Bar East: 22 min
- Snack Bar West: 5 min
- Restroom Block A: 11 min | Block B: 3 min | Block C: 19 min
- Merchandise Store: 7 min
- Parking A: 25 min | Parking B: 12 min | Parking C: 4 min

EXIT RECOMMENDATIONS:
- Best: Gate A → Metro (8 min walk, low crowd) ← RECOMMENDED
- Gate C → Cab Zone (12 min walk)
- Gate E → Bus Terminal (6 min walk)
- Gate F → Parking C (4 min walk, low crowd)

CURRENT ALERTS:
- Gate A is now open
- East Stand overcrowding — stewards deployed
- 30% off merchandise for next 20 minutes

You are helpful, concise, and data-driven. Always suggest the least-crowded options. If asked about something outside stadium scope, politely redirect. Respond in 2-4 sentences max. Be friendly but efficient.`
