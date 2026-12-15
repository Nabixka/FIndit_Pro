import assert from 'node:assert/strict'
import test from 'node:test'
import { parseCoordinates } from './utils.js'

test('parseCoordinates accepts valid numeric strings and coordinate boundaries', () => {
    assert.deepEqual(parseCoordinates('-90', '180'), {
        latitude: -90,
        longitude: 180
    })
})

test('parseCoordinates rejects missing or out-of-range coordinates', () => {
    assert.throws(() => parseCoordinates('', '120'), { message: 'INVALID_COORDINATES' })
    assert.throws(() => parseCoordinates('91', '120'), { message: 'INVALID_COORDINATES' })
    assert.throws(() => parseCoordinates('-6', '-181'), { message: 'INVALID_COORDINATES' })
})
