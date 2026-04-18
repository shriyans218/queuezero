import { describe, it, expect, vi, beforeEach } from 'vitest'
import { deriveZones } from '../lib/placesData'

describe('deriveZones — edge cases', () => {
  it('handles busyness of 0', () => {
    const zones = deriveZones(0, 50000)
    expect(Array.isArray(zones)).toBe(true)
    zones.forEach(z => {
      expect(z.crowd).toBeGreaterThanOrEqual(0)
      expect(z.crowd).toBeLessThanOrEqual(100)
    })
  })

  it('handles busyness of 100', () => {
    const zones = deriveZones(100, 50000)
    zones.forEach(z => {
      expect(z.crowd).toBeLessThanOrEqual(100)
    })
  })

  it('VIP box always lower than general stands at high busyness', () => {
    const zones = deriveZones(90, 50000)
    const vip   = zones.find(z => z.id === 'vip')
    const east  = zones.find(z => z.id === 'east')
    expect(vip.crowd).toBeLessThan(east.crowd)
  })

  it('all zones have position data (x, y, w, h)', () => {
    const zones = deriveZones(70, 50000)
    zones.forEach(z => {
      expect(z).toHaveProperty('x')
      expect(z).toHaveProperty('y')
      expect(z).toHaveProperty('w')
      expect(z).toHaveProperty('h')
    })
  })

  it('source is google-places when busyness provided', () => {
    const zones = deriveZones(80, 50000)
    const nonPitch = zones.filter(z => z.id !== 'pitch')
    nonPitch.forEach(z => {
      expect(z.source).toBe('google-places')
    })
  })

  it('source is estimated when busyness is null', () => {
    const zones = deriveZones(null, 50000)
    const nonPitch = zones.filter(z => z.id !== 'pitch')
    nonPitch.forEach(z => {
      expect(z.source).toBe('estimated')
    })
  })
})
