<script>
    import { onMount } from 'svelte'
    import '@fontsource-variable/geist-mono'
    import 'virtual:simple-icons.css'
    import { settings } from './lib/stores/settings-store.svelte.js'
    import { defaultTheme, defaultCustomColors } from './lib/config/themes.js'
    import Clock from './lib/components/Clock.svelte'
    import Links from './lib/components/Links.svelte'
    import Search from './lib/components/Search.svelte'
    import Settings from './lib/components/Settings.svelte'
    import Stats from './lib/components/Stats.svelte'
    import Tasks from './lib/components/Tasks.svelte'
    import Weather from './lib/components/Weather.svelte'
    import SolarRing from './lib/components/SolarRing.svelte'
    import Scratchpad from './lib/components/Scratchpad.svelte'
    import Pomodoro from './lib/components/Pomodoro.svelte'
    import Calendar from './lib/components/Calendar.svelte'
    import Countdown from './lib/components/Countdown.svelte'
    import CustomWidget from './lib/components/CustomWidget.svelte'
    import { isPrimaryWidgetOfType } from './lib/config/widgets.js'
    import { findSpatialNeighbor } from './lib/utils/spatial-nav.js'
    import { saveSettings } from './lib/stores/settings-store.svelte.js'
    import { isChrome } from './lib/utils/browser-detect.js'
    import iconSvg from '/public/icon.svg?raw'

    let showSettings = $state(false)
    let searchRef = $state(null)
    let boardRef = $state(null)
    let activeCardIndex = $state(null)
    let cardEntered = $state(false)
    let activeItemEl = null
    let systemDark = $state(true)

    onMount(() => {
        const mq = window.matchMedia('(prefers-color-scheme: dark)')
        systemDark = mq.matches
        const onSchemeChange = (e) => {
            systemDark = e.matches
        }
        mq.addEventListener('change', onSchemeChange)
        return () => mq.removeEventListener('change', onSchemeChange)
    })

    // Check if Google Tasks is available (Chrome only)
    const googleTasksAvailable = isChrome()

    let needsConfiguration = $derived.by(() => {
        const hasGlobalGeoWidget = settings.widgets.some(
            (w) =>
                (w.type === 'weather' || w.type === 'solar') &&
                (w.config?.latitude == null ||
                    w.config?.latitude === '' ||
                    w.config?.longitude == null ||
                    w.config?.longitude === '')
        )
        const hasPrimaryTasks = settings.widgets.some((w) => w.type === 'tasks')
        return (
            (hasGlobalGeoWidget &&
                settings.locationMode === 'manual' &&
                (settings.latitude === null || settings.longitude === null)) ||
            (hasPrimaryTasks &&
                settings.taskBackend === 'todoist' &&
                !settings.todoistApiToken) ||
            (hasPrimaryTasks &&
                settings.taskBackend === 'google-tasks' &&
                googleTasksAvailable &&
                !settings.googleTasksSignedIn)
        )
    })

    function closeSettings() {
        showSettings = false
    }

    function getBoardCards() {
        if (!boardRef) return []
        return Array.from(boardRef.querySelectorAll(':scope > .panel-wrapper'))
    }

    function clearActiveItem() {
        if (activeItemEl) {
            activeItemEl.classList.remove('nav-item-active')
            activeItemEl = null
        }
    }

    function setActiveItem(el) {
        clearActiveItem()
        if (!el) return
        activeItemEl = el
        el.classList.add('nav-item-active')
        el.focus({ preventScroll: true })
        el.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }

    function getCardItems(cardEl) {
        if (!cardEl) return []
        const candidates = Array.from(
            cardEl.querySelectorAll(
                'a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled)'
            )
        )
        return candidates.filter((el) => {
            if (
                el.classList.contains('panel-label') ||
                el.classList.contains('widget-label') ||
                el.classList.contains('task-title-input')
            ) {
                return false
            }
            const style = getComputedStyle(el)
            if (
                style.display === 'none' ||
                style.visibility === 'hidden' ||
                style.pointerEvents === 'none'
            ) {
                return false
            }
            const rect = el.getBoundingClientRect()
            return rect.width > 0 && rect.height > 0
        })
    }

    function handlePointerDown() {
        if (activeCardIndex !== null || cardEntered || activeItemEl) {
            clearActiveItem()
            activeCardIndex = null
            cardEntered = false
        }
    }

    function handleGlobalKeydown(event) {
        if (showSettings) return

        const active = document.activeElement
        const targetEl =
            active instanceof Element
                ? active
                : event.target instanceof Element
                  ? event.target
                  : null
        const cards = getBoardCards()
        const targetCard = targetEl?.closest('.panel-wrapper') || null
        const isTypingField =
            targetEl instanceof HTMLElement &&
            (targetEl.tagName === 'INPUT' ||
                targetEl.tagName === 'TEXTAREA' ||
                targetEl.isContentEditable)

        if (event.key === 'Escape') {
            if (isTypingField) {
                event.preventDefault()
                targetEl.blur()
                const idx = targetCard ? cards.indexOf(targetCard) : -1
                if (idx >= 0) activeCardIndex = idx
                cardEntered = false
                clearActiveItem()
                return
            }
            if (cardEntered) {
                event.preventDefault()
                if (targetEl instanceof HTMLElement && targetCard) {
                    targetEl.blur()
                }
                clearActiveItem()
                cardEntered = false
                return
            }
            if (activeCardIndex !== null) {
                event.preventDefault()
                clearActiveItem()
                activeCardIndex = null
                return
            }
            return
        }

        if (event.ctrlKey || event.altKey || event.metaKey) return
        if (isTypingField) return

        if (
            event.key === '/' &&
            settings.widgets.some((w) => w.type === 'search')
        ) {
            event.preventDefault()
            clearActiveItem()
            cardEntered = false
            const searchIdx = settings.widgets.findIndex(
                (w) => w.type === 'search'
            )
            activeCardIndex = searchIdx >= 0 ? searchIdx : 0
            searchRef?.focus()
            return
        }

        if (['h', 'j', 'k', 'l'].includes(event.key)) {
            if (cards.length === 0) return
            event.preventDefault()

            if (!cardEntered || activeCardIndex === null) {
                const rects = cards.map((c) => c.getBoundingClientRect())
                const nextIdx = findSpatialNeighbor(
                    rects,
                    activeCardIndex ?? -1,
                    event.key
                )
                if (nextIdx >= 0) {
                    activeCardIndex = nextIdx
                    cardEntered = false
                    clearActiveItem()
                    cards[nextIdx]?.scrollIntoView({
                        block: 'nearest',
                        inline: 'nearest',
                    })
                }
                return
            }

            const cardEl = cards[activeCardIndex]
            const items = getCardItems(cardEl)
            if (items.length === 0) return
            const curIdx = activeItemEl ? items.indexOf(activeItemEl) : -1
            const rects = items.map((el) => el.getBoundingClientRect())
            const nextIdx = findSpatialNeighbor(rects, curIdx, event.key)
            if (nextIdx >= 0 && items[nextIdx]) {
                setActiveItem(items[nextIdx])
            }
            return
        }

        if (event.key === 'Enter' && activeCardIndex !== null) {
            const cardEl = cards[activeCardIndex]
            if (!cardEl) return

            if (!cardEntered) {
                const items = getCardItems(cardEl)
                if (items.length === 0) return
                event.preventDefault()
                const preferred =
                    cardEl.querySelector('button.checkbox') || items[0]
                cardEntered = true
                setActiveItem(preferred)
                return
            }

            if (activeItemEl && document.activeElement !== activeItemEl) {
                event.preventDefault()
                activeItemEl.click()
            }
            return
        }

        if (cardEntered && activeCardIndex !== null) {
            const cardEl = cards[activeCardIndex]
            if (event.key === 'a') {
                const addInput = cardEl?.querySelector('input.add-task-input')
                if (addInput instanceof HTMLElement) {
                    event.preventDefault()
                    setActiveItem(addInput)
                    return
                }
            }
            if (event.key === 'e' && activeItemEl) {
                const taskRow = activeItemEl.closest('.task')
                const titleInput = taskRow?.querySelector('input.task-title-input')
                if (titleInput instanceof HTMLElement) {
                    event.preventDefault()
                    setActiveItem(titleInput)
                    return
                }
            }
        }

        if (!settings.linkHotkeys) return

        const link = settings.links.find((l) => l.hotkey === event.key)
        if (link && link.url) {
            event.preventDefault()
            event.stopPropagation()

            if (settings.linkTarget === '_blank') {
                window.open(link.url, '_blank', 'noopener,noreferrer')
            } else {
                window.location.assign(link.url)
            }
        }
    }

    function applyTheme(themeName) {
        document.documentElement.className =
            'theme-' + (themeName || defaultTheme)
    }

    function updateFavicon() {
        const style = getComputedStyle(document.documentElement)
        const bg = style.getPropertyValue('--bg-1').trim() || '#141414'
        const fg = style.getPropertyValue('--txt-2').trim() || '#aeaeae'
        const svg = iconSvg.replace('#141414', bg).replace('#aeaeae', fg)
        const link = document.querySelector('link[rel="icon"]')
        if (link) link.href = 'data:image/svg+xml,' + encodeURIComponent(svg)
    }

    function applyCustomThemeColors(colors) {
        let styleEl = document.getElementById('custom-theme-vars')
        if (!styleEl) {
            styleEl = document.createElement('style')
            styleEl.id = 'custom-theme-vars'
            document.head.appendChild(styleEl)
        }
        const c = colors || defaultCustomColors
        styleEl.textContent = `:root.theme-custom {
            --bg-1: ${c.bg1}; --bg-2: ${c.bg2}; --bg-3: ${c.bg3};
            --txt-1: ${c.txt1}; --txt-2: ${c.txt2}; --txt-3: ${c.txt3};
            --txt-4: ${c.txt4}; --txt-err: ${c.txtErr};
        }`
    }

    $effect(() => {
        const fontName = settings.font?.trim() || 'Geist Mono Variable'
        document.documentElement.style.setProperty(
            '--font-family',
            `'${fontName}', 'Geist Mono Variable', monospace`
        )
    })

    $effect(() => {
        const w = Number(settings.fontWeight) || 400
        document.documentElement.style.setProperty('--font-weight', String(w))
        document.documentElement.style.setProperty(
            '--font-weight-light',
            String(Math.max(100, w - 100))
        )
    })

    $effect(() => {
        const _dark = systemDark
        applyTheme(settings.currentTheme)
        updateFavicon()
    })

    $effect(() => {
        applyCustomThemeColors(settings.customThemeColors)
        updateFavicon()
    })

    $effect(() => {
        document.title = settings.tabTitle || '~'
    })

    $effect(() => {
        let styleEl = document.getElementById('custom-css')
        if (!styleEl) {
            styleEl = document.createElement('style')
            styleEl.id = 'custom-css'
            document.head.appendChild(styleEl)
        }
        styleEl.textContent = settings.customCSS || ''
    })

    $effect(() => {
        const idx = activeCardIndex
        const entered = cardEntered
        const _widgets = settings.widgets
        const cards = getBoardCards()
        if (idx !== null && idx >= cards.length) {
            activeCardIndex = cards.length > 0 ? cards.length - 1 : null
            cardEntered = false
            clearActiveItem()
            return
        }
        cards.forEach((card, i) => {
            card.classList.toggle('nav-selected', i === idx)
            card.classList.toggle('nav-entered', i === idx && entered)
        })
    })

    $effect(() => {
        saveSettings(settings)
    })
</script>

<svelte:window
    onkeydown={handleGlobalKeydown}
    onpointerdown={handlePointerDown}
/>

<main>
    <div class="container">
        <div class="board" bind:this={boardRef}>
            {#each settings.widgets as widget (widget.id)}
                {@const widthClass = `w-${widget.width || 'auto'}`}
                {@const primary = isPrimaryWidgetOfType(
                    settings.widgets,
                    widget
                )}
                {#if widget.type === 'search'}
                    {#if primary}
                        <Search
                            bind:this={searchRef}
                            {widget}
                            class={widthClass}
                        />
                    {:else}
                        <Search {widget} class={widthClass} />
                    {/if}
                {:else if widget.type === 'datetime'}
                    <Clock {widget} class={widthClass} />
                {:else if widget.type === 'stats'}
                    <Stats {widget} class={widthClass} />
                {:else if widget.type === 'weather'}
                    <Weather {widget} class={widthClass} />
                {:else if widget.type === 'tasks'}
                    <Tasks {widget} {primary} class={widthClass} />
                {:else if widget.type === 'links'}
                    <Links {widget} {primary} class={widthClass} />
                {:else if widget.type === 'solar'}
                    <SolarRing {widget} class={widthClass} />
                {:else if widget.type === 'scratchpad'}
                    <Scratchpad {widget} class={widthClass} />
                {:else if widget.type === 'pomodoro'}
                    <Pomodoro {widget} class={widthClass} />
                {:else if widget.type === 'calendar'}
                    <Calendar {widget} class={widthClass} />
                {:else if widget.type === 'countdown'}
                    <Countdown {widget} class={widthClass} />
                {:else if widget.type === 'custom'}
                    <CustomWidget {widget} class={widthClass} />
                {/if}
            {/each}
        </div>
    </div>

    <button
        class="settings-btn"
        class:needs-config={needsConfiguration}
        onclick={() => (showSettings = true)}
        aria-label="Open settings"
    >
        settings
    </button>

    <Settings {showSettings} {closeSettings} />
</main>

<style>
    main {
        display: flex;
        flex-direction: column;
        min-height: 100vh;
        justify-content: flex-start;
        align-items: center;
        padding: 24px 0 32px;
    }
    .container {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        width: 100%;
        max-width: min(1400px, 100%);
        margin: 0 auto;
        padding: 0 30px;
    }
    .board {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
        align-items: stretch;
    }
    .settings-btn {
        position: fixed;
        bottom: 0;
        right: 0;
        padding: 1.5rem;
        opacity: 0;
        color: var(--txt-3);
        z-index: 100;
    }
    .settings-btn:hover {
        opacity: 1;
    }
    .settings-btn.needs-config {
        opacity: 1;
        animation: pulse 1s ease-in-out infinite;
    }
    .settings-btn.needs-config:hover {
        opacity: 1;
        animation: none;
    }
</style>
