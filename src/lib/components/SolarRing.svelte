<script>
    import { onMount, onDestroy } from 'svelte'
    import { settings } from '../stores/settings-store.svelte.js'
    import { getSolarRingState } from '../utils/solar.js'

    let { widget = null, class: className = '' } = $props()

    let now = $state(new Date())
    let autoLat = $state(null)
    let autoLon = $state(null)
    let geoError = $state('')
    let intervalId = null

    const hasCustomCoords = $derived(
        widget?.config?.latitude != null &&
            widget?.config?.latitude !== '' &&
            !Number.isNaN(Number(widget?.config?.latitude)) &&
            widget?.config?.longitude != null &&
            widget?.config?.longitude !== '' &&
            !Number.isNaN(Number(widget?.config?.longitude))
    )

    const coords = $derived.by(() => {
        if (hasCustomCoords) {
            return {
                lat: Number(widget.config.latitude),
                lon: Number(widget.config.longitude),
            }
        }
        if (settings.locationMode === 'auto') {
            if (autoLat !== null && autoLon !== null) {
                return { lat: autoLat, lon: autoLon }
            }
            return null
        }
        if (settings.latitude !== null && settings.longitude !== null) {
            return {
                lat: Number(settings.latitude),
                lon: Number(settings.longitude),
            }
        }
        return null
    })

    const ring = $derived.by(() => {
        if (!coords) return null
        return getSolarRingState(now, coords.lat, coords.lon, settings.timeFormat)
    })

    function requestAutoLocation() {
        if (
            hasCustomCoords ||
            settings.locationMode !== 'auto' ||
            !navigator.geolocation
        ) {
            return
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                autoLat = Math.round(pos.coords.latitude * 100) / 100
                autoLon = Math.round(pos.coords.longitude * 100) / 100
                geoError = ''
            },
            () => {
                geoError = 'location unavailable'
            },
            { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
        )
    }

    onMount(() => {
        requestAutoLocation()
        intervalId = setInterval(() => {
            now = new Date()
        }, 30000)
    })

    onDestroy(() => {
        if (intervalId) clearInterval(intervalId)
    })

    $effect(() => {
        const _mode = settings.locationMode
        if (_mode === 'auto') {
            requestAutoLocation()
        }
    })
</script>

<div class="panel-wrapper {className}">
    <div class="panel-label">solar</div>
    <div class="panel">
        {#if widget?.config?.label?.trim()}
            <div class="solar-label">{widget.config.label.trim()}</div>
        {/if}

        {#if !ring}
            <div class="solar-empty">
                {geoError || 'set location in settings'}
            </div>
        {:else}
            <div class="ring-wrap">
                <svg
                    viewBox="0 0 148 148"
                    width="148"
                    height="148"
                    role="img"
                    aria-label={`Solar cycle, next ${ring.arrow === '↓' ? 'sunset' : 'sunrise'} at ${ring.centerLabel}`}
                >
                    {#if ring.nightPath}
                        <path d={ring.nightPath} class="night-arc" />
                    {/if}
                    {#if ring.dayPath}
                        <path d={ring.dayPath} class="day-arc" />
                    {/if}
                    {#if ring.isDay}
                        <circle
                            cx={ring.dotX}
                            cy={ring.dotY}
                            r="5.5"
                            class="dot-day"
                        />
                    {:else}
                        <circle
                            cx={ring.dotX}
                            cy={ring.dotY}
                            r="4.25"
                            class="dot-night"
                        />
                    {/if}
                </svg>
                <div class="center-readout">
                    {#if ring.arrow === '↓'}
                        <span class="arrow">↓</span>
                    {/if}
                    <span
                        class="time"
                        class:compact={ring.centerLabel.length > 5}
                        >{ring.centerLabel}</span
                    >
                    {#if ring.arrow === '↑'}
                        <span class="arrow">↑</span>
                    {/if}
                </div>
            </div>
        {/if}
    </div>
</div>

<style>
    .panel-wrapper {
        flex: 1 1 min(13rem, 100%);
        max-width: 100%;
    }
    .panel {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
    }
    .solar-label {
        align-self: flex-start;
        font-size: 0.875rem;
        color: var(--txt-3);
    }
    .solar-empty {
        color: var(--txt-3);
        font-size: 0.875rem;
        text-align: center;
    }
    .ring-wrap {
        position: relative;
        width: 148px;
        height: 148px;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    svg {
        display: block;
        width: 148px;
        height: 148px;
    }
    .day-arc {
        fill: none;
        stroke: var(--txt-1);
        stroke-width: 2.5;
        stroke-linecap: round;
        stroke-linejoin: round;
    }
    .night-arc {
        fill: none;
        stroke: var(--txt-3);
        stroke-opacity: 0.45;
        stroke-width: 2.5;
        stroke-linecap: round;
        stroke-linejoin: round;
    }
    .dot-day {
        fill: var(--txt-1);
    }
    .dot-night {
        fill: var(--bg-1);
        stroke: var(--txt-1);
        stroke-width: 2.5;
    }
    .center-readout {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        pointer-events: none;
        line-height: 1.1;
        gap: 2px;
    }
    .time {
        color: var(--txt-1);
        font-size: 1.25rem;
        font-weight: var(--font-weight);
    }
    .time.compact {
        font-size: 1rem;
    }
    .arrow {
        color: var(--txt-3);
        font-size: 0.8rem;
    }
</style>
