<script>
    import { onMount } from 'svelte'
    import { settings } from '../stores/settings-store.svelte.js'

    let { widget = null, class: className = '' } = $props()

    let query = $state('')
    let mode = $state('all')
    let inputEl = $state(null)

    export function focus() {
        inputEl?.focus()
    }

    onMount(() => {
        if (!settings.linkHotkeys) {
            inputEl?.focus()
        }
    })

    function setMode(nextMode) {
        mode = nextMode
        inputEl?.focus()
    }

    function handleSubmit(event) {
        event.preventDefault()
        const trimmed = query.trim()
        if (!trimmed) return

        const params = new URLSearchParams({ q: trimmed })
        if (mode === 'images') {
            params.set('iax', 'images')
            params.set('ia', 'images')
        }

        window.location.assign(`https://duckduckgo.com/?${params.toString()}`)
    }
</script>

<div class="panel-wrapper {className}">
    <form class="panel" onsubmit={handleSubmit} role="search">
        <span class="prompt" aria-hidden="true">&gt;</span>
        <input
            bind:this={inputEl}
            type="text"
            bind:value={query}
            placeholder="search duckduckgo..."
            aria-label="Search DuckDuckGo"
            autocomplete="off"
        />
        <div class="mode-toggle" role="group" aria-label="Search mode">
            <button
                type="button"
                class:active={mode === 'all'}
                aria-pressed={mode === 'all'}
                onclick={() => setMode('all')}
            >
                all
            </button>
            <span class="mode-sep" aria-hidden="true">|</span>
            <button
                type="button"
                class:active={mode === 'images'}
                aria-pressed={mode === 'images'}
                onclick={() => setMode('images')}
            >
                images
            </button>
        </div>
    </form>
</div>

<style>
    .panel {
        display: flex;
        align-items: center;
        gap: 1ch;
        height: 50px;
        padding: 0 1.25rem;
    }
    .prompt {
        color: var(--txt-3);
        flex-shrink: 0;
    }
    .panel:focus-within .prompt {
        color: var(--txt-2);
    }
    input {
        flex: 1;
        min-width: 0;
        background: transparent;
        border: none;
        padding: 0;
        color: var(--txt-1);
        caret-color: var(--txt-1);
    }
    input::placeholder {
        color: var(--txt-3);
    }
    .mode-toggle {
        display: inline-flex;
        align-items: center;
        gap: 0.5ch;
        flex-shrink: 0;
    }
    .mode-sep {
        color: var(--txt-3);
        font-size: 0.875rem;
        line-height: 1.4;
        user-select: none;
    }
    .mode-toggle button {
        padding: 0.15rem 0.5rem;
        font-size: 0.875rem;
        color: var(--txt-3);
        line-height: 1.4;
    }
    .mode-toggle button:hover {
        color: var(--txt-1);
    }
    .mode-toggle button.active,
    .mode-toggle button.active:hover {
        background: var(--txt-4);
        color: var(--bg-1);
        font-weight: 400;
    }
</style>
