import { describe, it, expect } from 'vitest'
import {
    parseCountdownInput,
    computeCountdownDelta,
    isCountdownPast,
} from './countdown.js'

describe('countdown parser and delta', () => {
    it('parses DDMMYYYY plain text at end or start with event title', () => {
        expect(parseCountdownInput('birthday 19062001')).toEqual({
            title: 'birthday',
            date: '2001-06-19',
            match: { start: 9, end: 17 },
        })
        expect(parseCountdownInput('19062001 summer solstice')).toEqual({
            title: 'summer solstice',
            date: '2001-06-19',
            match: { start: 0, end: 8 },
        })
    })

    it('rejects impossible calendar dates like 31022026', () => {
        expect(parseCountdownInput('nope 31022026')).toBeNull()
        expect(parseCountdownInput('nope 19132001')).toBeNull()
        expect(parseCountdownInput('no date here')).toBeNull()
    })

    it('computes relative day delta cleanly', () => {
        const ref = new Date(2026, 11, 15, 13, 0)
        expect(computeCountdownDelta('2026-12-15', ref)).toBe('today')
        expect(computeCountdownDelta('2026-12-16', ref)).toBe('1d')
        expect(computeCountdownDelta('2026-12-25', ref)).toBe('10d')
        expect(computeCountdownDelta('2026-12-14', ref)).toBe('1d ago')
        expect(isCountdownPast('2026-12-14', ref)).toBe(true)
        expect(isCountdownPast('2026-12-15', ref)).toBe(false)
    })
})
