<script>
    import { onMount } from 'svelte'
    import { settings } from '../stores/settings-store.svelte.js'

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

    function handleInputKeydown(event) {
        if (event.key === 'Escape') {
            inputEl?.blur()
        }
    }
</script>

<div class="panel-wrapper">
    <form class="panel" onsubmit={handleSubmit} role="search">
        <span class="prompt" aria-hidden="true">&gt;</span>
        <input
            bind:this={inputEl}
            type="text"
            bind:value={query}
            onkeydown={handleInputKeydown}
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
        padding: 0 1.5rem;
        transition: border-color 120ms ease;
    }
    .panel:focus-within {
        border-color: var(--txt-4);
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
        gap: 2px;
        padding: 2px;
        border: 1px solid var(--bg-3);
        background: var(--bg-2);
        flex-shrink: 0;
    }
    .mode-toggle button {
        padding: 0.15rem 0.6rem;
        font-size: 0.875rem;
        color: var(--txt-3);
        line-height: 1.4;
    }
    .mode-toggle button:hover {
        color: var(--txt-2);
    }
    .mode-toggle button.active {
        background: var(--bg-3);
        color: var(--txt-1);
    }
</style>
