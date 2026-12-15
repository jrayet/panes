<script>
    import { onMount, onDestroy } from 'svelte'
    import { settings } from '../stores/settings-store.svelte.js'

    let { widget = null, class: className = '' } = $props()

    let currentHrs = $state('')
    let currentMin = $state('')
    let currentSec = $state('')
    let currentAmPm = $state('')
    let currentDate = $state('')
    let tzError = $state(false)
    let clockInterval = null

    function updateTime() {
        const now = new Date()
        const tz = widget?.config?.timeZone?.trim() || undefined
        const locale = settings.dateFormat === 'dmy' ? 'en-GB' : 'en-US'

        let hours = now.getHours()
        let mins = now.getMinutes()
        let secs = now.getSeconds()
        let formattedDate = ''
        tzError = false

        if (tz) {
            try {
                const parts = new Intl.DateTimeFormat('en-US', {
                    timeZone: tz,
                    hour12: false,
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                }).formatToParts(now)
                const get = (t) =>
                    Number(parts.find((p) => p.type === t)?.value ?? 0)
                hours = get('hour') % 24
                mins = get('minute')
                secs = get('second')
                formattedDate = new Intl.DateTimeFormat(locale, {
                    timeZone: tz,
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                })
                    .format(now)
                    .toLowerCase()
            } catch {
                tzError = true
            }
        }

        if (settings.timeFormat === '12hr') {
            currentAmPm = hours >= 12 ? 'pm' : 'am'
            hours = hours % 12
            if (hours === 0) hours = 12
        } else {
            currentAmPm = ''
        }

        currentHrs = hours.toString().padStart(2, '0')
        currentMin = mins.toString().padStart(2, '0')
        currentSec = secs.toString().padStart(2, '0')

        if (!formattedDate) {
            formattedDate = new Intl.DateTimeFormat(locale, {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
            })
                .format(now)
                .toLowerCase()
        }
        currentDate = formattedDate
    }

    function startClock() {
        updateTime()

        const now = new Date()
        const msUntilNextSecond = 1000 - now.getMilliseconds()

        setTimeout(() => {
            updateTime()
            clockInterval = setInterval(updateTime, 1000)
        }, msUntilNextSecond)
    }

    function handleVisibilityChange() {
        if (document.visibilityState === 'visible') {
            startClock()
        } else {
            if (clockInterval) {
                clearInterval(clockInterval)
                clockInterval = null
            }
        }
    }

    onMount(() => {
        startClock()
        document.addEventListener('visibilitychange', handleVisibilityChange)
    })

    $effect(() => {
        const _tz = widget?.config?.timeZone
        const _fmt = settings.timeFormat
        const _df = settings.dateFormat
        updateTime()
    })

    onDestroy(() => {
        if (clockInterval) {
            clearInterval(clockInterval)
        }
        document.removeEventListener('visibilitychange', handleVisibilityChange)
    })
</script>

<div class="panel-wrapper {className}">
    <div class="panel-label">datetime</div>
    <div class="panel">
        {#if widget?.config?.label?.trim() || tzError}
            <div class="clock-meta">
                {#if widget?.config?.label?.trim()}
                    <span class="sub-label">{widget.config.label.trim()}</span>
                {/if}
                {#if tzError}
                    <span class="error">invalid timezone</span>
                {/if}
            </div>
        {/if}
        <div class="clock">
            {currentHrs}<span class="colon">:</span>{currentMin}{#if settings.showSeconds}<span
                class="colon">:</span
            >{currentSec}{/if}
            {#if settings.timeFormat === '12hr'}
                <span class="ampm">{currentAmPm}</span>
            {/if}
        </div>
        <div class="date">{currentDate}</div>
    </div>
</div>

<style>
    .panel-wrapper {
        flex: 3 1 min(22rem, 100%);
        max-width: 100%;
    }
    .clock-meta {
        display: flex;
        gap: 1ch;
        font-size: 0.875rem;
        margin-bottom: 0.25rem;
    }
    .sub-label {
        color: var(--txt-3);
    }
    .clock {
        font-size: clamp(2rem, 9vw, 3.125rem);
        font-weight: var(--font-weight-light);
        color: var(--txt-1);
        line-height: 1.12;
        margin: 0 0 0.5rem 0;
    }
    .colon,
    .ampm {
        color: var(--txt-2);
    }
    .date {
        font-size: clamp(1rem, 4.2vw, 1.5rem);
        color: var(--txt-3);
        line-height: 1.35;
        margin: 0;
    }
</style>
