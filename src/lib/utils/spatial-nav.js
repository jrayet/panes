/**
 * Finds the best spatial neighbor index among `rects` when moving in Vim
 * direction `dir` ('h' = left, 'j' = down, 'k' = up, 'l' = right) from `currentIndex`.
 */
export function findSpatialNeighbor(rects, currentIndex, dir) {
    if (!Array.isArray(rects) || rects.length === 0) return -1
    if (currentIndex == null || currentIndex < 0 || currentIndex >= rects.length) {
        return 0
    }

    const curr = rects[currentIndex]
    const cx = (curr.left + curr.right) / 2
    const cy = (curr.top + curr.bottom) / 2
    const eps = 2

    let bestIdx = -1
    let bestScore = Infinity

    for (let i = 0; i < rects.length; i++) {
        if (i === currentIndex) continue
        const r = rects[i]
        const rcx = (r.left + r.right) / 2
        const rcy = (r.top + r.bottom) / 2

        let inDirection = false
        let primaryDist = 0
        let intervalGap = 0
        let centerOffset = 0

        if (dir === 'h' || dir === 'l') {
            const sharesRow = curr.bottom > r.top + eps && r.bottom > curr.top + eps
            inDirection =
                sharesRow && (dir === 'h' ? rcx < cx - eps : rcx > cx + eps)
            primaryDist =
                dir === 'h'
                    ? Math.max(0, curr.left - r.right)
                    : Math.max(0, r.left - curr.right)
            centerOffset = Math.abs(rcy - cy)
        } else if (dir === 'k' || dir === 'j') {
            const isAboveOrBelow =
                dir === 'k'
                    ? r.bottom <= curr.top + eps || rcy < curr.top
                    : r.top >= curr.bottom - eps || rcy > curr.bottom
            inDirection =
                isAboveOrBelow &&
                (dir === 'k' ? rcy < cy - eps : rcy > cy + eps)
            primaryDist =
                dir === 'k'
                    ? Math.max(0, curr.top - r.bottom)
                    : Math.max(0, r.top - curr.bottom)
            intervalGap = Math.max(
                0,
                Math.max(curr.left - r.right, r.left - curr.right)
            )
            centerOffset = Math.abs(rcx - cx)
        }

        if (!inDirection) continue

        // Prefer aligned rows/columns first, then nearest gap along the axis
        const alignmentPenalty = intervalGap > 0 ? 10000 + intervalGap * 10 : 0
        const score = alignmentPenalty + primaryDist * 4 + centerOffset

        if (score < bestScore) {
            bestScore = score
            bestIdx = i
        }
    }

    return bestIdx === -1 ? currentIndex : bestIdx
}
