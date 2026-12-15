<script>
    let { widget, class: className = '' } = $props()

    const charCount = $derived((widget.config.text || '').length)
</script>

<div class="panel-wrapper {className}">
    <div class="panel-label">scratchpad</div>
    <div class="panel">
        <div class="header">
            <span class="title">{widget.config.title?.trim() || 'notes'}</span>
            <span class="count">{charCount}</span>
        </div>
        <textarea
            bind:value={widget.config.text}
            placeholder="type notes..."
            aria-label="Scratchpad notes"
            rows="6"
        ></textarea>
    </div>
</div>

<style>
    .panel-wrapper {
        flex: 1 1 min(20rem, 100%);
        max-width: 100%;
    }
    .panel {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }
    .header {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        font-size: 0.875rem;
    }
    .title {
        color: var(--txt-1);
    }
    .count {
        color: var(--txt-3);
    }
    textarea {
        flex: 1;
        width: 100%;
        min-height: 8rem;
        background: transparent;
        border: none;
        padding: 0;
        resize: vertical;
        font: inherit;
        color: var(--txt-2);
        line-height: 1.5;
    }
    textarea:focus {
        outline: none;
    }
    textarea::placeholder {
        color: var(--txt-3);
    }
</style>
