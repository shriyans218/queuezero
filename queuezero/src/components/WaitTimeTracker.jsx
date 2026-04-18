import { useState, useEffect, useRef } from 'react'
import { subscribeWaitTimes } from '../lib/firebase'
import clsx from 'clsx'

const CATEGORIES = ['all', 'food', 'restroom', 'parking', 'merch', 'medical']

const CATEGORY_ICON = {
  food: '🍔', restroom: '🚻', parking: '🅿️', merch: '👕', medical: '🏥', all: '⚡',
}

function waitColor(wait) {
  if (wait === 0) return 'text-accent'
  if (wait <= 8)  return 'text-accent'
  if (wait <= 15) return 'text-warn'
  return 'text-danger'
}

function waitBg(wait) {
  if (wait === 0) return 'border-accent/30 bg-accent/5'
  if (wait <= 8)  return 'border-accent/30 bg-accent/5'
  if (wait <= 15) return 'border-warn/30 bg-warn/5'
  return 'border-danger/30 bg-danger/5'
}

function capacityBar(current, capacity) {
  const pct = Math.round((current / capacity) * 100)
  let color = '#00e5a0'
  if (pct > 85) color = '#ef4444'
  else if (pct > 65) color = '#f59e0b'
  return { pct, color }
}

export default function WaitTimeTracker({ initialPoints }) {
  const [points, setPoints]     = useState(initialPoints || [])
  const [filter, setFilter]     = useState('all')
  const [prevMap, setPrevMap]   = useState({})
  const [flashSet, setFlashSet] = useState(new Set())
  const unsub = useRef(null)

  useEffect(() => { if (initialPoints?.length) setPoints(initialPoints) }, [initialPoints])

  useEffect(() => {
    unsub.current = subscribeWaitTimes((data) => {
      const list = Array.isArray(data) ? data : Object.values(data)
      setPoints((prev) => {
        const prevM = {}
        prev.forEach((p) => (prevM[p.id] = p.wait))
        const changed = new Set()
        list.forEach((p) => { if (prevM[p.id] !== undefined && prevM[p.id] !== p.wait) changed.add(p.id) })
        if (changed.size) {
          setFlashSet(changed)
          setTimeout(() => setFlashSet(new Set()), 600)
        }
        return list
      })
    })
    return () => { if (typeof unsub.current === 'function') unsub.current() }
  }, [])

  const filtered = filter === 'all' ? points : points.filter((p) => p.category === filter)
  const avgWait  = filtered.length ? Math.round(filtered.reduce((a, p) => a + p.wait, 0) / filtered.length) : 0

  return (
    <div className="flex flex-col gap-4">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Avg Wait',  value: `${avgWait}m`,   sub: 'across all points' },
          { label: 'Shortest',  value: `${Math.min(...(filtered.map((p) => p.wait) || [0]))}m`, sub: 'best option now' },
          { label: 'Longest',   value: `${Math.max(...(filtered.map((p) => p.wait) || [0]))}m`, sub: 'avoid this one' },
        ].map(({ label, value, sub }) => (
          <div key={label} className="bg-panel border border-border rounded-xl p-3">
            <p className="text-muted text-[11px] font-mono uppercase tracking-wider mb-1">{label}</p>
            <p className="text-bright font-display font-bold text-xl leading-none">{value}</p>
            <p className="text-muted text-xs mt-1">{sub}</p>
          </div>
        ))}
      </div>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            aria-label={`Filter by ${cat}`} aria-pressed={filter === cat}
            className={clsx(
              'flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
              filter === cat
                ? 'bg-accent text-void border-accent font-semibold'
                : 'text-muted border-border hover:border-accent/40 hover:text-text'
            )}
          >
            <span>{CATEGORY_ICON[cat]}</span>
            <span className="capitalize">{cat}</span>
          </button>
        ))}
      </div>

      {/* Wait time cards */}
      <div role="list" aria-label="Wait times" className="flex flex-col gap-2">
        {filtered
          .sort((a, b) => a.wait - b.wait)
          .map((point) => {
            const { pct, color } = capacityBar(point.current, point.capacity)
            const isFlashing = flashSet.has(point.id)
            return (
              <div
                key={point.id}
                className={clsx(
                  'bg-panel border rounded-xl p-4 transition-all duration-300',
                  waitBg(point.wait),
                  isFlashing && 'scale-[1.01]'
                )}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{point.icon}</span>
                    <span className="text-text font-medium text-sm">{point.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {point.wait === 0 && (
                      <span className="text-[10px] bg-accent/10 text-accent border border-accent/30 px-2 py-0.5 rounded-full font-mono">NO WAIT</span>
                    )}
                    <span className={clsx('font-display font-bold text-2xl tabular-nums', waitColor(point.wait))}>
                      {point.wait === 0 ? '—' : `${point.wait}m`}
                    </span>
                  </div>
                </div>

                {/* Capacity bar */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-border/50 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, background: color }}
                    />
                  </div>
                  <span className="text-muted text-[11px] font-mono whitespace-nowrap">
                    {point.current}/{point.capacity}
                  </span>
                </div>
              </div>
            )
          })}
      </div>

      {/* Live update indicator */}
      <div className="flex items-center gap-2 justify-center py-2">
        <span className="live-dot w-1.5 h-1.5 rounded-full bg-accent" />
        <span className="text-muted text-xs font-mono">Live — updates every 5s via Firebase</span>
      </div>
    </div>
  )
}
