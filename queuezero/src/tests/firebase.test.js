import { describe, it, expect, vi, afterEach } from 'vitest'

// Mock firebase before importing
vi.mock('firebase/app', () => ({ initializeApp: vi.fn(() => ({})) }))
vi.mock('firebase/database', () => ({
  getDatabase: vi.fn(() => ({})),
  ref: vi.fn(),
  onValue: vi.fn(),
  set: vi.fn(),
  push: vi.fn(),
  serverTimestamp: vi.fn(),
}))

import { subscribeWaitTimes, subscribeCrowdZones } from '../lib/firebase'

describe('firebase lib — simulated mode', () => {
  afterEach(() => vi.clearAllTimers())

  it('subscribeWaitTimes calls callback with array', () => {
    vi.useFakeTimers()
    const cb = vi.fn()
    const unsub = subscribeWaitTimes(cb)
    expect(cb).toHaveBeenCalledOnce()
    const result = cb.mock.calls[0][0]
    expect(Array.isArray(result)).toBe(true)
    if (typeof unsub === 'function') unsub()
    vi.useRealTimers()
  })

  it('subscribeWaitTimes returns unsubscribe function', () => {
    const cb = vi.fn()
    const unsub = subscribeWaitTimes(cb)
    expect(typeof unsub).toBe('function')
    unsub()
  })

  it('wait point data has correct shape', () => {
    const cb = vi.fn()
    const unsub = subscribeWaitTimes(cb)
    const points = cb.mock.calls[0][0]
    points.forEach(p => {
      expect(p).toHaveProperty('id')
      expect(p).toHaveProperty('wait')
      expect(p).toHaveProperty('current')
      expect(p).toHaveProperty('capacity')
      expect(p.wait).toBeGreaterThanOrEqual(0)
      expect(p.current).toBeLessThanOrEqual(p.capacity)
    })
    unsub()
  })

  it('subscribeCrowdZones calls callback with array', () => {
    const cb = vi.fn()
    const unsub = subscribeCrowdZones(cb)
    expect(cb).toHaveBeenCalledOnce()
    const result = cb.mock.calls[0][0]
    expect(Array.isArray(result)).toBe(true)
    if (typeof unsub === 'function') unsub()
  })

  it('crowd zone data has crowd percentage', () => {
    const cb = vi.fn()
    const unsub = subscribeCrowdZones(cb)
    const zones = cb.mock.calls[0][0]
    zones.forEach(z => {
      expect(z).toHaveProperty('crowd')
      expect(z.crowd).toBeGreaterThanOrEqual(0)
      expect(z.crowd).toBeLessThanOrEqual(100)
    })
    if (typeof unsub === 'function') unsub()
  })
})
