<script>
    import { onDestroy } from 'svelte'

    let { widget = null, class: className = '' } = $props()

    const workSecs = $derived(
        Math.max(1, Number(widget?.config?.workMinutes) || 25) * 60
    )
    const breakSecs = $derived(
        Math.max(1, Number(widget?.config?.breakMinutes) || 5) * 60
    )

    let phase = $state('work')
    let running = $state(false)
    let remaining = $state(25 * 60)
    let completed = $state(0)
    let timerId = null

    $effect(() => {
        if (!running) {
            remaining = phase === 'work' ? workSecs : breakSecs
        }
    })

    const formatted = $derived.by(() => {
        const mins = Math.floor(remaining / 60)
        const secs = remaining % 60
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
    })

    function playChime() {
        try {
            const Ctx = window.AudioContext || window.webkitAudioContext
            if (!Ctx) return
            const ctx = new Ctx()
            const osc = ctx.createOscillator()
            const gain = ctx.createGain()
            osc.type = 'sine'
            osc.frequency.setValueAtTime(660, ctx.currentTime)
            gain.gain.setValueAtTime(0.08, ctx.currentTime)
            gain.gain.exponentialRampToValueAtTime(
                0.0001,
                ctx.currentTime + 0.35
            )
            osc.connect(gain)
            gain.connect(ctx.destination)
            osc.start()
            osc.stop(ctx.currentTime + 0.35)
        } catch {
            // Audio playback blocked or unavailable
        }
    }

    function stopTimer() {
        if (timerId) {
            clearInterval(timerId)
            timerId = null
        }
        running = false
    }

    function tick() {
        if (remaining > 1) {
            remaining -= 1
            return
        }
        stopTimer()
        playChime()
        if (phase === 'work') {
            completed += 1
            phase = 'break'
            remaining = breakSecs
        } else {
            phase = 'work'
            remaining = workSecs
        }
    }

    function toggleRun() {
        if (running) {
            stopTimer()
            return
        }
        running = true
        timerId = setInterval(tick, 1000)
    }

    function resetTimer() {
        stopTimer()
        remaining = phase === 'work' ? workSecs : breakSecs
    }

    function switchPhase() {
        stopTimer()
        phase = phase === 'work' ? 'break' : 'work'
        remaining = phase === 'work' ? workSecs : breakSecs
    }

    onDestroy(() => {
        if (timerId) clearInterval(timerId)
    })
</script>

<div class="panel-wrapper {className}">
    <div class="panel-label">pomodoro</div>
    <div class="panel">
        <div class="meta">
            <span class="phase">{phase === 'work' ? 'focus' : 'break'}</span>
            {#if completed > 0}
                <span class="cycles">x{completed}</span>
            {/if}
        </div>
        <div class="display">{formatted}</div>
        <div class="controls">
            <button onclick={toggleRun}>
                <span class="bracket">[</span><span class="action"
                    >{running ? 'pause' : 'start'}</span
                ><span class="bracket">]</span>
            </button>
            <button onclick={resetTimer}>
                <span class="bracket">[</span><span class="action">reset</span
                ><span class="bracket">]</span>
            </button>
            <button onclick={switchPhase}>
                <span class="bracket">[</span><span class="action"
                    >{phase === 'work' ? 'break' : 'focus'}</span
                ><span class="bracket">]</span>
            </button>
        </div>
    </div>
</div>

<style>
    .panel-wrapper {
        flex: 1 1 min(16rem, 100%);
        max-width: 100%;
    }
    .panel {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 0.75rem;
    }
    .meta {
        display: flex;
        justify-content: space-between;
        font-size: 0.875rem;
    }
    .phase {
        color: var(--txt-3);
    }
    .cycles {
        color: var(--txt-4);
    }
    .display {
        font-size: 2.5rem;
        font-weight: var(--font-weight-light);
        color: var(--txt-1);
        line-height: 1.1;
    }
    .controls {
        display: flex;
        flex-wrap: wrap;
        gap: 1ch;
    }
    .bracket {
        color: var(--txt-3);
    }
    .action {
        color: var(--txt-2);
    }
    button:hover .bracket,
    button:hover .action {
        color: var(--txt-1);
    }
</style>
