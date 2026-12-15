export const WIDGET_WIDTHS = ['auto', 'half', 'full']

export const WIDGET_CATALOG = [
    {
        type: 'search',
        name: 'search',
        description: 'duckduckgo search bar',
        defaultWidth: 'full',
        defaultConfig: () => ({}),
    },
    {
        type: 'datetime',
        name: 'datetime',
        description: 'clock & date (optional timezone)',
        defaultWidth: 'auto',
        defaultConfig: () => ({ label: '', timeZone: '' }),
    },
    {
        type: 'stats',
        name: 'stats',
        description: 'load, ping, fps & viewport',
        defaultWidth: 'auto',
        defaultConfig: () => ({}),
    },
    {
        type: 'weather',
        name: 'weather',
        description: 'conditions & forecast',
        defaultWidth: 'auto',
        defaultConfig: () => ({ label: '', latitude: null, longitude: null }),
    },
    {
        type: 'tasks',
        name: 'tasks',
        description: 'task checklist',
        defaultWidth: 'auto',
        defaultConfig: () => ({ label: '', tasks: [] }),
    },
    {
        type: 'links',
        name: 'links',
        description: 'quick links panel',
        defaultWidth: 'full',
        defaultConfig: () => ({
            links: [
                {
                    title: 'example',
                    url: 'https://example.com',
                    icon: '',
                    hotkey: '',
                },
            ],
        }),
    },
    {
        type: 'solar',
        name: 'solar ring',
        description: '24h solar ring & next sun transition',
        defaultWidth: 'auto',
        defaultConfig: () => ({ label: '', latitude: null, longitude: null }),
    },
    {
        type: 'scratchpad',
        name: 'scratchpad',
        description: 'local notes saved automatically',
        defaultWidth: 'auto',
        defaultConfig: () => ({ title: 'notes', text: '' }),
    },
    {
        type: 'pomodoro',
        name: 'pomodoro',
        description: 'focus & break timer',
        defaultWidth: 'auto',
        defaultConfig: () => ({ workMinutes: 25, breakMinutes: 5 }),
    },
    {
        type: 'calendar',
        name: 'calendar',
        description: 'monthly calendar grid',
        defaultWidth: 'auto',
        defaultConfig: () => ({ weekStart: 'monday' }),
    },
    {
        type: 'countdown',
        name: 'countdown',
        description: 'days until target dates',
        defaultWidth: 'auto',
        defaultConfig: () => ({
            items: [
                {
                    id: 'next-year',
                    title: 'new year',
                    date: `${new Date().getFullYear() + 1}-01-01`,
                },
            ],
        }),
    },
    {
        type: 'custom',
        name: 'custom html',
        description: 'sandboxed html & css snippet',
        defaultWidth: 'auto',
        defaultConfig: () => ({
            title: 'custom',
            html: '<div class="card">hello world</div>',
            css: '.card { color: var(--txt-1); }',
            height: 160,
        }),
    },
]

const CATALOG_BY_TYPE = Object.fromEntries(
    WIDGET_CATALOG.map((entry) => [entry.type, entry])
)

export function getWidgetMeta(type) {
    return CATALOG_BY_TYPE[type] || null
}

export function createWidgetId(type) {
    const rand = Math.random().toString(36).slice(2, 7)
    return `${type}-${Date.now().toString(36)}-${rand}`
}

export function createWidgetInstance(type, overrides = {}) {
    const meta = getWidgetMeta(type)
    if (!meta) {
        throw new Error(`Unknown widget type: ${type}`)
    }
    const defaultCfg = meta.defaultConfig()
    return {
        id: overrides.id || createWidgetId(type),
        type,
        width: WIDGET_WIDTHS.includes(overrides.width)
            ? overrides.width
            : meta.defaultWidth,
        config: {
            ...defaultCfg,
            ...(overrides.config || {}),
        },
    }
}

export function createDefaultWidgets() {
    return [
        createWidgetInstance('search', { id: 'search-1', width: 'full' }),
        createWidgetInstance('datetime', { id: 'datetime-1', width: 'auto' }),
        createWidgetInstance('stats', { id: 'stats-1', width: 'auto' }),
        createWidgetInstance('weather', { id: 'weather-1', width: 'auto' }),
        createWidgetInstance('tasks', { id: 'tasks-1', width: 'auto' }),
        createWidgetInstance('links', { id: 'links-1', width: 'full' }),
    ]
}

export function migrateWidgetsFromFlags(parsed = {}) {
    const widgets = []
    if (parsed.showSearch !== false) {
        widgets.push(
            createWidgetInstance('search', { id: 'search-1', width: 'full' })
        )
    }
    if (parsed.showClock !== false) {
        widgets.push(
            createWidgetInstance('datetime', {
                id: 'datetime-1',
                width: 'auto',
            })
        )
    }
    if (parsed.showStats !== false) {
        widgets.push(
            createWidgetInstance('stats', { id: 'stats-1', width: 'auto' })
        )
    }
    if (parsed.showWeather !== false) {
        widgets.push(
            createWidgetInstance('weather', { id: 'weather-1', width: 'auto' })
        )
    }
    if (parsed.showTasks !== false) {
        widgets.push(
            createWidgetInstance('tasks', { id: 'tasks-1', width: 'auto' })
        )
    }
    if (parsed.showLinks !== false) {
        widgets.push(
            createWidgetInstance('links', { id: 'links-1', width: 'full' })
        )
    }
    return widgets
}

export function sanitizeWidgets(list) {
    if (!Array.isArray(list)) return createDefaultWidgets()
    const seen = new Set()
    const clean = []
    for (const item of list) {
        if (!item || typeof item !== 'object') continue
        const meta = getWidgetMeta(item.type)
        if (!meta) continue
        let id =
            typeof item.id === 'string' && item.id.trim()
                ? item.id.trim()
                : createWidgetId(item.type)
        while (seen.has(id)) {
            id = createWidgetId(item.type)
        }
        seen.add(id)
        clean.push(
            createWidgetInstance(item.type, {
                id,
                width: item.width,
                config: item.config,
            })
        )
    }
    return clean
}

export function isPrimaryWidgetOfType(widgets, widget) {
    if (!Array.isArray(widgets) || !widget) return true
    return widgets.find((w) => w.type === widget.type)?.id === widget.id
}
