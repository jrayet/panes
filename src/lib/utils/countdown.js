/**
 * Parses an inline countdown entry such as "birthday 19062001" or "19062001 birthday"
 * expecting an 8-digit DDMMYYYY date token.
 */
export function parseCountdownInput(text) {
    if (typeof text !== 'string') return null

    const re = /(^|\s)(\d{8})(?=\s|$)/g
    let match
    while ((match = re.exec(text)) !== null) {
        const token = match[2]
        const day = Number(token.slice(0, 2))
        const month = Number(token.slice(2, 4))
        const year = Number(token.slice(4, 8))

        if (month < 1 || month > 12 || day < 1 || day > 31) continue

        const check = new Date(Date.UTC(year, month - 1, day))
        if (
            check.getUTCFullYear() !== year ||
            check.getUTCMonth() !== month - 1 ||
            check.getUTCDate() !== day
        ) {
            continue
        }

        const start = match.index + match[1].length
        const end = start + token.length
        const title = `${text.slice(0, start)} ${text.slice(end)}`
            .replace(/\s+/g, ' ')
            .trim()
        const date = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`

        return {
            title,
            date,
            match: { start, end },
        }
    }

    return null
}

/**
 * Computes compact relative day delta string for a YYYY-MM-DD date.
 */
export function computeCountdownDelta(dateStr, now = new Date()) {
    if (!dateStr) return ''
    const parts = dateStr.split('-').map(Number)
    if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr
    const [y, m, d] = parts
    const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
    const targetUtc = Date.UTC(y, m - 1, d)
    const diffDays = Math.round((targetUtc - todayUtc) / 86400000)

    if (diffDays === 0) return 'today'
    if (diffDays === 1) return '1d'
    if (diffDays === -1) return '1d ago'
    if (diffDays > 0) return `${diffDays}d`
    return `${Math.abs(diffDays)}d ago`
}

/**
 * Returns true if YYYY-MM-DD is strictly before today.
 */
export function isCountdownPast(dateStr, now = new Date()) {
    if (!dateStr) return false
    const parts = dateStr.split('-').map(Number)
    if (parts.length !== 3 || parts.some(Number.isNaN)) return false
    const [y, m, d] = parts
    const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
    return Date.UTC(y, m - 1, d) < todayUtc
}
