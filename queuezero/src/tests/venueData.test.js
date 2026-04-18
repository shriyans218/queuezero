import { describe, it, expect } from 'vitest'
import { generateVenueData } from '../data/venueData'
import { deriveZones } from '../lib/placesData'

const MOCK_VENUE = {
  name: 'Test Stadium',
  address: 'Test City',
  lat: 12.97,
  lng: 77.59,
  capacity: 50000,
  sport: 'Cricket',
  eventName: 'Test Match',
}

describe('generateVenueData', () => {
  it('returns venue object with correct name', () => {
    const data = generateVenueData(MOCK_VENUE)
    expect(data.venue.name).toBe('Test Stadium')
  })

  it('occupancy is within valid range', () => {
    const data = generateVenueData(MOCK_VENUE)
    expect(data.venue.occupancy).toBeGreaterThan(0)
    expect(data.venue.occupancy).toBeLessThanOrEqual(MOCK_VENUE.capacity)
  })

  it('occupancyPct is between 0 and 100', () => {
    const data = generateVenueData(MOCK_VENUE)
    expect(data.venue.occupancyPct).toBeGreaterThanOrEqual(0)
    expect(data.venue.occupancyPct).toBeLessThanOrEqual(100)
  })

  it('generates wait points array', () => {
    const data = generateVenueData(MOCK_VENUE)
    expect(Array.isArray(data.waitPoints)).toBe(true)
    expect(data.waitPoints.length).toBeGreaterThan(0)
  })

  it('every wait point has required fields', () => {
    const data = generateVenueData(MOCK_VENUE)
    data.waitPoints.forEach(p => {
      expect(p).toHaveProperty('id')
      expect(p).toHaveProperty('label')
      expect(p).toHaveProperty('wait')
      expect(p).toHaveProperty('category')
      expect(p.wait).toBeGreaterThanOrEqual(0)
    })
  })

  it('generates alerts array', () => {
    const data = generateVenueData(MOCK_VENUE)
    expect(Array.isArray(data.alerts)).toBe(true)
    expect(data.alerts.length).toBeGreaterThan(0)
  })

  it('alerts have required fields', () => {
    const data = generateVenueData(MOCK_VENUE)
    data.alerts.forEach(a => {
      expect(a).toHaveProperty('id')
      expect(a).toHaveProperty('type')
      expect(a).toHaveProperty('title')
      expect(a).toHaveProperty('body')
    })
  })
})

describe('deriveZones', () => {
  it('returns array of zones', () => {
    const zones = deriveZones(80, 50000)
    expect(Array.isArray(zones)).toBe(true)
    expect(zones.length).toBeGreaterThan(0)
  })

  it('pitch zone always has 0 crowd', () => {
    const zones = deriveZones(90, 50000)
    const pitch = zones.find(z => z.id === 'pitch')
    expect(pitch).toBeDefined()
    expect(pitch.crowd).toBe(0)
  })

  it('crowd values are between 0 and 100', () => {
    const zones = deriveZones(75, 50000)
    zones.forEach(z => {
      expect(z.crowd).toBeGreaterThanOrEqual(0)
      expect(z.crowd).toBeLessThanOrEqual(100)
    })
  })

  it('each zone has a level property', () => {
    const zones = deriveZones(70, 50000)
    zones.forEach(z => {
      expect(['low', 'medium', 'high']).toContain(z.level)
    })
  })

  it('high busyness produces high crowd zones', () => {
    const zones = deriveZones(95, 50000)
    const nonPitch = zones.filter(z => z.id !== 'pitch')
    const highZones = nonPitch.filter(z => z.level === 'high')
    expect(highZones.length).toBeGreaterThan(0)
  })

  it('low busyness produces low crowd zones', () => {
    const zones = deriveZones(20, 50000)
    const nonPitch = zones.filter(z => z.id !== 'pitch')
    const lowZones = nonPitch.filter(z => z.level === 'low')
    expect(lowZones.length).toBeGreaterThan(0)
  })

  it('works with null busyness (time-estimated fallback)', () => {
    const zones = deriveZones(null, 50000)
    expect(Array.isArray(zones)).toBe(true)
    expect(zones.length).toBeGreaterThan(0)
  })
})
