import { describe, it, expect } from 'vitest'
import {
    WIDGET_CATALOG,
    createDefaultWidgets,
    createWidgetInstance,
    migrateWidgetsFromFlags,
    sanitizeWidgets,
    isPrimaryWidgetOfType,
} from './widgets.js'

describe('widget registry and migration', () => {
    it('exposes all 12 catalog widget types including solar and custom', () => {
        const types = WIDGET_CATALOG.map((w) => w.type)
        expect(types).toContain('solar')
        expect(types).toContain('scratchpad')
        expect(types).toContain('pomodoro')
        expect(types).toContain('calendar')
        expect(types).toContain('countdown')
        expect(types).toContain('custom')
        expect(types).toHaveLength(12)
    })

    it('migrates legacy boolean flags into ordered widget instances', () => {
        const migrated = migrateWidgetsFromFlags({
            showSearch: true,
            showClock: false,
            showStats: true,
            showWeather: true,
            showTasks: false,
            showLinks: true,
        })
        expect(migrated.map((w) => w.type)).toEqual([
            'search',
            'stats',
            'weather',
            'links',
        ])
    })

    it('deduplicates ids and drops unknown widget types during sanitize', () => {
        const clean = sanitizeWidgets([
            { id: 'w1', type: 'solar', width: 'half', config: { label: 'home' } },
            { id: 'w1', type: 'weather', width: 'invalid', config: {} },
            { id: 'bad', type: 'nonexistent' },
        ])
        expect(clean).toHaveLength(2)
        expect(clean[0].id).toBe('w1')
        expect(clean[1].id).not.toBe('w1')
        expect(clean[1].width).toBe('auto')
        expect(clean[0].config.label).toBe('home')
    })

    it('identifies primary vs secondary widget instances by type', () => {
        const defaults = createDefaultWidgets()
        const extraWeather = createWidgetInstance('weather')
        const combined = [...defaults, extraWeather]
        const firstWeather = combined.find((w) => w.type === 'weather')

        expect(isPrimaryWidgetOfType(combined, firstWeather)).toBe(true)
        expect(isPrimaryWidgetOfType(combined, extraWeather)).toBe(false)
    })
})
