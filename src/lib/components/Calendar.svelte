<script>
    let { widget = null, class: className = '' } = $props()

    const today = new Date()
    let viewYear = $state(today.getFullYear())
    let viewMonth = $state(today.getMonth())

    const weekStart = $derived(widget?.config?.weekStart || 'monday')

    const weekdays = $derived(
        weekStart === 'sunday'
            ? ['su', 'mo', 'tu', 'we', 'th', 'fr', 'sa']
            : ['mo', 'tu', 'we', 'th', 'fr', 'sa', 'su']
    )

    const monthLabel = $derived(
        new Intl.DateTimeFormat('en-US', {
            month: 'long',
            year: 'numeric',
        })
            .format(new Date(viewYear, viewMonth, 1))
            .toLowerCase()
    )

    const isCurrentMonth = $derived(
        viewYear === today.getFullYear() && viewMonth === today.getMonth()
    )

    const cells = $derived.by(() => {
        const firstDay = new Date(viewYear, viewMonth, 1)
        const rawDow = firstDay.getDay()
        const leading =
            weekStart === 'sunday' ? rawDow : (rawDow + 6) % 7
        const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
        const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate()

        const list = []
        for (let i = leading - 1; i >= 0; i--) {
            list.push({ day: prevMonthDays - i, outside: true, isToday: false })
        }
        for (let d = 1; d <= daysInMonth; d++) {
            const isToday =
                viewYear === today.getFullYear() &&
                viewMonth === today.getMonth() &&
                d === today.getDate()
            list.push({ day: d, outside: false, isToday })
        }
        const trailing = (7 - (list.length % 7)) % 7
        for (let d = 1; d <= trailing; d++) {
            list.push({ day: d, outside: true, isToday: false })
        }
        return list
    })

    function prevMonth() {
        if (viewMonth === 0) {
            viewYear -= 1
            viewMonth = 11
        } else {
            viewMonth -= 1
        }
    }

    function nextMonth() {
        if (viewMonth === 11) {
            viewYear += 1
            viewMonth = 0
        } else {
            viewMonth += 1
        }
    }

    function resetToday() {
        viewYear = today.getFullYear()
        viewMonth = today.getMonth()
    }
</script>

<div class="panel-wrapper {className}">
    <div class="panel-label">calendar</div>
    <div class="panel">
        <div class="header">
            <span class="month">{monthLabel}</span>
            <div class="nav">
                {#if !isCurrentMonth}
                    <button onclick={resetToday} title="Jump to today"
                        >[•]</button
                    >
                {/if}
                <button onclick={prevMonth} aria-label="Previous month"
                    >&lt;</button
                >
                <button onclick={nextMonth} aria-label="Next month">&gt;</button>
            </div>
        </div>
        <div class="grid">
            {#each weekdays as day}
                <div class="dow">{day}</div>
            {/each}
            {#each cells as cell}
                <div
                    class="cell"
                    class:outside={cell.outside}
                    class:today={cell.isToday}
                >
                    {cell.day}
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
    .panel {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }
    .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    .month {
        color: var(--txt-1);
    }
    .nav {
        display: flex;
        gap: 1ch;
    }
    .nav button {
        color: var(--txt-3);
    }
    .nav button:hover {
        color: var(--txt-1);
    }
    .grid {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        gap: 0.25rem;
        text-align: center;
        font-size: 0.875rem;
    }
    .dow {
        color: var(--txt-3);
        padding-bottom: 0.25rem;
    }
    .cell {
        color: var(--txt-2);
        padding: 0.15rem 0;
    }
    .cell.outside {
        color: var(--txt-3);
        opacity: 0.45;
    }
    .cell.today {
        background: var(--txt-4);
        color: var(--bg-1);
    }
</style>
