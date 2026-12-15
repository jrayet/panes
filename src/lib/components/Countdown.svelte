<script>
    import AddTask from './AddTask.svelte'
    import {
        parseCountdownInput,
        computeCountdownDelta,
        isCountdownPast,
    } from '../utils/countdown.js'

    let { widget, class: className = '' } = $props()

    let newInput = $state('')
    let inputError = $state('')

    const items = $derived(
        Array.isArray(widget.config.items) ? widget.config.items : []
    )
    const countLabel = $derived(items.length === 1 ? 'countdown' : 'countdowns')
    const parsedInput = $derived(parseCountdownInput(newInput))

    function handleInput() {
        if (inputError) inputError = ''
    }

    function addItem(event) {
        event.preventDefault()
        const trimmed = newInput.trim()
        if (!trimmed) return

        const parsed = parseCountdownInput(newInput)
        if (!parsed || !parsed.title) {
            inputError = 'enter name + DDMMYYYY (e.g. trip 19062001)'
            return
        }

        widget.config.items = [
            ...items,
            {
                id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
                title: parsed.title,
                date: parsed.date,
            },
        ]
        newInput = ''
        inputError = ''
    }

    function removeItem(id) {
        widget.config.items = items.filter((it) => it.id !== id)
    }
</script>

<div class="panel-wrapper {className}">
    <div class="panel-label">countdown</div>
    <div class="panel">
        <div class="widget-header">
            <span>
                <span class="bright">{items.length}</span>
                {countLabel}
            </span>
            <AddTask
                bind:value={newInput}
                parsed={parsedInput}
                placeholder="new countdown"
                ariaLabel="Add countdown"
                show={items.length === 0}
                oninput={handleInput}
                onsubmit={addItem}
            />
        </div>

        {#if inputError}
            <div class="hint error">{inputError}</div>
        {/if}

        <br />
        <div class="list">
            {#each items as item (item.id)}
                <div class="row" class:past={isCountdownPast(item.date)}>
                    <span class="delta">{computeCountdownDelta(item.date)}</span>
                    <span class="name">{item.title}</span>
                    <button
                        type="button"
                        class="del"
                        onclick={() => removeItem(item.id)}
                        aria-label="Remove countdown"
                        title="delete"
                    >
                        x
                    </button>
                </div>
            {/each}
        </div>
    </div>
</div>

<style>
    .panel-wrapper {
        flex: 1 1 min(18rem, 100%);
        max-width: 100%;
    }
    .widget-header {
        display: flex;
        gap: 1ch;
    }
    .hint {
        font-size: 0.875rem;
        margin-top: 0.25rem;
    }
    .list {
        max-height: 16.5rem;
        overflow: auto;
        scrollbar-width: none;
    }
    .row {
        display: flex;
        align-items: baseline;
        gap: 1ch;
        white-space: nowrap;
    }
    .delta {
        min-width: 6ch;
        color: var(--txt-1);
        flex-shrink: 0;
    }
    .row.past .delta {
        color: var(--txt-3);
    }
    .name {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        color: var(--txt-2);
    }
    .del {
        opacity: 0;
        pointer-events: none;
        color: var(--txt-3);
    }
    .row:hover .del,
    .row:focus-within .del {
        opacity: 1;
        pointer-events: auto;
    }
    .del:hover {
        color: var(--txt-err);
    }
</style>
