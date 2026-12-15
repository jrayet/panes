<script>
    import { tick } from 'svelte'
    import { settings } from '../stores/settings-store.svelte.js'

    let { widget, class: className = '' } = $props()

    let themeVarsCss = $state('')

    function readThemeVars() {
        if (typeof document === 'undefined') return
        const style = getComputedStyle(document.documentElement)
        const names = [
            '--bg-1',
            '--bg-2',
            '--bg-3',
            '--panel-border',
            '--txt-1',
            '--txt-2',
            '--txt-3',
            '--txt-4',
            '--txt-err',
            '--font-family',
            '--font-weight',
        ]
        themeVarsCss = names
            .map((name) => `${name}: ${style.getPropertyValue(name).trim()};`)
            .join(' ')
    }

    $effect(() => {
        const _theme = settings.currentTheme
        const _custom = settings.customThemeColors
        const _font = settings.font
        const _weight = settings.fontWeight
        tick().then(readThemeVars)
    })

    const frameHeight = $derived(
        Math.max(48, Math.min(800, Number(widget?.config?.height) || 160))
    )

    const srcdoc = $derived(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
:root { ${themeVarsCss} }
* { box-sizing: border-box; }
html, body {
    margin: 0;
    padding: 0;
    background: transparent;
    color: var(--txt-2);
    font-family: var(--font-family);
    font-weight: var(--font-weight);
    font-variant-numeric: tabular-nums;
    line-height: 1.5;
}
${widget?.config?.css || ''}
</style>
</head>
<body>${widget?.config?.html || ''}</body>
</html>`)
</script>

<div class="panel-wrapper {className}">
    <div class="panel-label">{widget?.config?.title || 'custom'}</div>
    <div class="panel">
        {#if widget?.config?.title?.trim()}
            <div class="custom-title">{widget.config.title.trim()}</div>
        {/if}
        <iframe
            title={widget?.config?.title || 'custom widget'}
            sandbox=""
            {srcdoc}
            style="height: {frameHeight}px;"
        ></iframe>
    </div>
</div>

<style>
    .panel-wrapper {
        flex: 1 1 min(18rem, 100%);
        max-width: 100%;
    }
    .panel {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }
    .custom-title {
        color: var(--txt-3);
        font-size: 0.875rem;
    }
    iframe {
        width: 100%;
        border: none;
        background: transparent;
        display: block;
    }
</style>
