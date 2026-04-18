import { initializeApp } from 'firebase/app'
import { getDatabase, ref, onValue, set, push, serverTimestamp } from 'firebase/database'
import { WAIT_POINTS, ZONES } from '../data/mockData'

// Firebase config from env vars
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL:       import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
}

const USE_FIREBASE = !!import.meta.env.VITE_FIREBASE_API_KEY

let app, db

if (USE_FIREBASE) {
  app = initializeApp(firebaseConfig)
  db  = getDatabase(app)
}

// ── Real-time wait times ──────────────────────────────────────────────────────
export function subscribeWaitTimes(callback) {
  if (USE_FIREBASE) {
    const waitRef = ref(db, 'waitTimes')
    return onValue(waitRef, (snap) => {
      const data = snap.val()
      if (data) callback(data)
    })
  }

  // Simulated mode — jitter values every 5 s
  const jitter = () =>
    WAIT_POINTS.map((p) => ({
      ...p,
      wait: Math.max(0, p.wait + Math.floor(Math.random() * 5) - 2),
      current: Math.min(p.capacity, Math.max(0, p.current + Math.floor(Math.random() * 10) - 5)),
    }))

  callback(jitter())
  const timer = setInterval(() => callback(jitter()), 5000)
  return () => clearInterval(timer)
}

// ── Real-time crowd zones ─────────────────────────────────────────────────────
export function subscribeCrowdZones(callback) {
  if (USE_FIREBASE) {
    const zonesRef = ref(db, 'crowdZones')
    return onValue(zonesRef, (snap) => {
      const data = snap.val()
      if (data) callback(data)
    })
  }

  const jitterZones = () =>
    ZONES.map((z) => ({
      ...z,
      crowd: Math.min(100, Math.max(0, z.crowd + Math.floor(Math.random() * 4) - 2)),
    }))

  callback(jitterZones())
  const timer = setInterval(() => callback(jitterZones()), 6000)
  return () => clearInterval(timer)
}

// ── Write alert (Firebase or console) ────────────────────────────────────────
export async function pushAlert(alert) {
  if (USE_FIREBASE) {
    const alertsRef = ref(db, 'alerts')
    await push(alertsRef, { ...alert, timestamp: serverTimestamp() })
  } else {
    console.log('[QueueZero] Alert pushed (simulated):', alert)
  }
}

export { db }
