import { describe, it, expect } from 'vitest'
import {
    getSolarTimesMinutes,
    minutesToAngle,
    formatSolarMinutes,
    getSolarRingState,
} from './solar.js'

describe('solar math', () => {
    it('computes sensible sunrise, solar noon, and sunset for Paris in June vs December', () => {
        const summer = getSolarTimesMinutes(new Date(2026, 5, 21, 12, 0), 48.85, 2.35)
        const winter = getSolarTimesMinutes(new Date(2026, 11, 21, 12, 0), 48.85, 2.35)

        expect(summer.polarState).toBeNull()
        expect(winter.polarState).toBeNull()
        expect(summer.sunriseMinutes).toBeLessThan(summer.solarNoonMinutes)
        expect(summer.solarNoonMinutes).toBeLessThan(summer.sunsetMinutes)
        const summerDay = summer.sunsetMinutes - summer.sunriseMinutes
        const winterDay = winter.sunsetMinutes - winter.sunriseMinutes
        expect(summerDay).toBeGreaterThan(winterDay + 360)
    })

    it('detects polar day and polar night at extreme latitudes', () => {
        const arcticSummer = getSolarTimesMinutes(new Date(2026, 5, 21, 12, 0), 78.22, 15.63)
        const arcticWinter = getSolarTimesMinutes(new Date(2026, 11, 21, 12, 0), 78.22, 15.63)
        expect(arcticSummer.polarState).toBe('day')
        expect(arcticWinter.polarState).toBe('night')
    })

    it('anchors solar noon at the top (-PI / 2)', () => {
        expect(minutesToAngle(750, 750)).toBeCloseTo(-Math.PI / 2, 6)
    })

    it('formats minutes in 24hr and 12hr styles', () => {
        expect(formatSolarMinutes(65, '24hr')).toBe('01:05')
        expect(formatSolarMinutes(825, '12hr')).toBe('1:45 pm')
        expect(formatSolarMinutes(-15, '24hr')).toBe('23:45')
    })

    it('builds ring state showing sunset arrow during the day and sunrise arrow at night', () => {
        const midday = getSolarRingState(new Date(2026, 5, 21, 13, 0), 48.85, 2.35, '24hr')
        expect(midday.isDay).toBe(true)
        expect(midday.arrow).toBe('↓')
        expect(midday.dayPath).toContain('M ')
        expect(midday.nightPath).toContain('M ')

        const night = getSolarRingState(new Date(2026, 5, 21, 2, 0), 48.85, 2.35, '24hr')
        expect(night.isDay).toBe(false)
        expect(night.arrow).toBe('↑')
    })
})
