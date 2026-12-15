export const MINUTES_PER_DAY = 24 * 60

/**
 * Computes local sunrise, sunset, and solar noon (in minutes from midnight)
 * using NOAA's truncated Fourier approximations (Spencer, 1971).
 */
export function getSolarTimesMinutes(date, latDeg, lonDeg) {
    const year = date.getFullYear()
    const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
    const daysInYear = isLeap ? 366 : 365

    // Use UTC midnight so DST transitions don't shift the day count
    const utcMidnight = Date.UTC(year, date.getMonth(), date.getDate())
    const utcJan1 = Date.UTC(year, 0, 1)
    const dayOfYear = Math.floor((utcMidnight - utcJan1) / 86400000) + 1

    const gamma = ((2 * Math.PI) / daysInYear) * (dayOfYear - 1)

    const eqTime =
        229.18 *
        (0.000075 +
            0.001868 * Math.cos(gamma) -
            0.032077 * Math.sin(gamma) -
            0.014615 * Math.cos(2 * gamma) -
            0.040849 * Math.sin(2 * gamma))

    const decl =
        0.006918 -
        0.399912 * Math.cos(gamma) +
        0.070257 * Math.sin(gamma) -
        0.006758 * Math.cos(2 * gamma) +
        0.000907 * Math.sin(2 * gamma) -
        0.002697 * Math.cos(3 * gamma) +
        0.00148 * Math.sin(3 * gamma)

    const latRad = (latDeg * Math.PI) / 180
    const zenithRad = (90.833 * Math.PI) / 180
    const cosH =
        Math.cos(zenithRad) / (Math.cos(latRad) * Math.cos(decl)) -
        Math.tan(latRad) * Math.tan(decl)

    // Sample offset at local noon so DST transition mornings stay aligned
    const tzOffsetMin = new Date(
        year,
        date.getMonth(),
        date.getDate(),
        12,
        0,
        0
    ).getTimezoneOffset()
    const solarNoonMinutes = Math.round(720 - 4 * lonDeg - eqTime - tzOffsetMin)

    if (cosH <= -1) {
        return {
            sunriseMinutes: null,
            sunsetMinutes: null,
            solarNoonMinutes,
            polarState: 'day',
        }
    }
    if (cosH >= 1) {
        return {
            sunriseMinutes: null,
            sunsetMinutes: null,
            solarNoonMinutes,
            polarState: 'night',
        }
    }

    const halfDayMinutes = 4 * ((Math.acos(cosH) * 180) / Math.PI)

    return {
        sunriseMinutes: Math.round(solarNoonMinutes - halfDayMinutes),
        sunsetMinutes: Math.round(solarNoonMinutes + halfDayMinutes),
        solarNoonMinutes,
        polarState: null,
    }
}

/**
 * Maps minutes from midnight to radians, anchored with solar noon at 12 o'clock (-PI / 2).
 */
export function minutesToAngle(minutes, solarNoonMinutes) {
    return (
        ((minutes - solarNoonMinutes) / MINUTES_PER_DAY) * 2 * Math.PI -
        Math.PI / 2
    )
}

/**
 * Shortest angular distance (in minutes) on a 24h circular dial.
 */
export function circularMinuteDiff(a, b) {
    const diff = (((a - b) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY
    return Math.min(diff, MINUTES_PER_DAY - diff)
}

/**
 * Formats minutes from midnight in 12hr or 24hr clock style.
 */
export function formatSolarMinutes(minutes, timeFormat = '24hr') {
    const normalized =
        ((Math.round(minutes) % MINUTES_PER_DAY) + MINUTES_PER_DAY) %
        MINUTES_PER_DAY
    const hours24 = Math.floor(normalized / 60)
    const mins = normalized % 60
    const minsStr = String(mins).padStart(2, '0')

    if (timeFormat === '12hr') {
        const suffix = hours24 >= 12 ? 'pm' : 'am'
        const hours12 = hours24 % 12 || 12
        return `${hours12}:${minsStr} ${suffix}`
    }

    return `${String(hours24).padStart(2, '0')}:${minsStr}`
}

/**
 * Builds SVG path strings for an arc [fromMinutes, toMinutes] while carving out
 * a halo gap around `nowMinutes` so the solar dot sits cleanly on the ring.
 */
export function buildSolarArcPath(
    cx,
    cy,
    radius,
    fromMinutes,
    toMinutes,
    nowMinutes,
    solarNoonMinutes,
    haloMinutes = 36
) {
    if (fromMinutes >= toMinutes) return ''

    const segments = []
    let current = []

    for (let m = fromMinutes; m <= toMinutes; m += 2) {
        if (circularMinuteDiff(m, nowMinutes) < haloMinutes) {
            if (current.length > 1) segments.push(current)
            current = []
            continue
        }
        const angle = minutesToAngle(m, solarNoonMinutes)
        const x = (cx + radius * Math.cos(angle)).toFixed(2)
        const y = (cy + radius * Math.sin(angle)).toFixed(2)
        current.push(`${x} ${y}`)
    }

    if (current.length > 1) segments.push(current)

    return segments.map((pts) => `M ${pts.join(' L ')}`).join(' ')
}

/**
 * Computes full rendering data for the 24h solar ring at the given date & coordinates.
 */
export function getSolarRingState(
    date,
    latDeg,
    lonDeg,
    timeFormat = '24hr',
    {
        size = 148,
        radius = 62,
        arcGapMinutes = 12,
        haloMinutes = 36,
    } = {}
) {
    const nowMinutes = date.getHours() * 60 + date.getMinutes()
    const { sunriseMinutes, sunsetMinutes, solarNoonMinutes, polarState } =
        getSolarTimesMinutes(date, latDeg, lonDeg)

    const isDay = polarState
        ? polarState === 'day'
        : nowMinutes >= sunriseMinutes && nowMinutes < sunsetMinutes

    let arrow = null
    let centerLabel

    if (polarState === 'day') {
        centerLabel = '24h'
    } else if (polarState === 'night') {
        centerLabel = '0h'
    } else if (nowMinutes < sunriseMinutes) {
        arrow = '↑'
        centerLabel = formatSolarMinutes(sunriseMinutes, timeFormat)
    } else if (nowMinutes < sunsetMinutes) {
        arrow = '↓'
        centerLabel = formatSolarMinutes(sunsetMinutes, timeFormat)
    } else {
        const tomorrow = new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate() + 1
        )
        const nextDay = getSolarTimesMinutes(tomorrow, latDeg, lonDeg)
        if (nextDay.polarState) {
            centerLabel = nextDay.polarState === 'day' ? '24h' : '0h'
        } else {
            arrow = '↑'
            centerLabel = formatSolarMinutes(nextDay.sunriseMinutes, timeFormat)
        }
    }

    const center = size / 2
    let dayPath = ''
    let nightPath = ''

    if (polarState === 'day') {
        dayPath = buildSolarArcPath(
            center,
            center,
            radius,
            0,
            MINUTES_PER_DAY,
            nowMinutes,
            solarNoonMinutes,
            haloMinutes
        )
    } else if (polarState === 'night') {
        nightPath = buildSolarArcPath(
            center,
            center,
            radius,
            0,
            MINUTES_PER_DAY,
            nowMinutes,
            solarNoonMinutes,
            haloMinutes
        )
    } else {
        nightPath = buildSolarArcPath(
            center,
            center,
            radius,
            sunsetMinutes + arcGapMinutes,
            sunriseMinutes + MINUTES_PER_DAY - arcGapMinutes,
            nowMinutes,
            solarNoonMinutes,
            haloMinutes
        )
        dayPath = buildSolarArcPath(
            center,
            center,
            radius,
            sunriseMinutes + arcGapMinutes,
            sunsetMinutes - arcGapMinutes,
            nowMinutes,
            solarNoonMinutes,
            haloMinutes
        )
    }

    const dotAngle = minutesToAngle(nowMinutes, solarNoonMinutes)
    const dotX = center + radius * Math.cos(dotAngle)
    const dotY = center + radius * Math.sin(dotAngle)

    return {
        isDay,
        arrow,
        centerLabel,
        polarState,
        sunriseMinutes,
        sunsetMinutes,
        solarNoonMinutes,
        dayPath,
        nightPath,
        dotX,
        dotY,
    }
}
