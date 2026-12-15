import { describe, it, expect } from 'vitest'
import { findSpatialNeighbor } from './spatial-nav.js'

const makeRect = (left, top, width, height) => ({
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
})

describe('spatial navigation', () => {
    // Board layout:
    // [0] full-width search bar (y: 0..50)
    // [1] clock (x: 0..400, y: 66..200), [2] stats (x: 416..600, y: 66..200)
    // [3] weather (x: 0..300, y: 216..400), [4] tasks (x: 316..600, y: 216..400)
    const BOARD = [
        makeRect(0, 0, 600, 50),
        makeRect(0, 66, 400, 134),
        makeRect(416, 66, 184, 134),
        makeRect(0, 216, 300, 184),
        makeRect(316, 216, 284, 184),
    ]

    it('returns -1 on empty rect list and 0 when nothing is selected', () => {
        expect(findSpatialNeighbor([], -1, 'j')).toBe(-1)
        expect(findSpatialNeighbor(BOARD, -1, 'j')).toBe(0)
        expect(findSpatialNeighbor(BOARD, null, 'l')).toBe(0)
    })

    it('moves left/right along a row with h and l', () => {
        expect(findSpatialNeighbor(BOARD, 1, 'l')).toBe(2)
        expect(findSpatialNeighbor(BOARD, 2, 'h')).toBe(1)
        expect(findSpatialNeighbor(BOARD, 3, 'l')).toBe(4)
        expect(findSpatialNeighbor(BOARD, 4, 'h')).toBe(3)
    })

    it('moves down and up between stacked cards with j and k', () => {
        expect(findSpatialNeighbor(BOARD, 1, 'j')).toBe(3)
        expect(findSpatialNeighbor(BOARD, 2, 'j')).toBe(4)
        expect(findSpatialNeighbor(BOARD, 3, 'k')).toBe(1)
        expect(findSpatialNeighbor(BOARD, 4, 'k')).toBe(2)
        expect(findSpatialNeighbor(BOARD, 1, 'k')).toBe(0)
        expect(findSpatialNeighbor(BOARD, 0, 'j')).toBe(1)
    })

    it('stays on current card when moving past the outer edge', () => {
        expect(findSpatialNeighbor(BOARD, 0, 'k')).toBe(0)
        expect(findSpatialNeighbor(BOARD, 1, 'h')).toBe(1)
        expect(findSpatialNeighbor(BOARD, 2, 'l')).toBe(2)
        expect(findSpatialNeighbor(BOARD, 3, 'j')).toBe(3)
    })

    it('navigates 2D multi-column link lists cleanly', () => {
        const links = [
            makeRect(0, 0, 120, 24),
            makeRect(0, 28, 120, 24),
            makeRect(140, 0, 120, 24),
            makeRect(140, 28, 120, 24),
        ]
        expect(findSpatialNeighbor(links, 0, 'j')).toBe(1)
        expect(findSpatialNeighbor(links, 0, 'l')).toBe(2)
        expect(findSpatialNeighbor(links, 2, 'j')).toBe(3)
        expect(findSpatialNeighbor(links, 3, 'h')).toBe(1)
        expect(findSpatialNeighbor(links, 3, 'k')).toBe(2)
    })
})
