import test from 'node:test'
import assert from 'node:assert/strict'
import { makePop } from '../src/sound.js'

test('o som sobe de tom, termina em silêncio e não satura', () => {
  for (const rate of [44100, 48000]) {
    for (const compact of [true, false]) {
      const wave = makePop(rate, compact)
      const peak = Math.max(...wave.map(Math.abs))
      assert.ok(peak > 0.05 && peak < 0.21)
      assert.equal(Math.abs(wave[0]), 0)
      assert.equal(Math.abs(wave.at(-1)), 0)
      const mid = Math.floor(wave.length / 2)
      const crossings = (start) => {
        let count = 0
        for (let i = start + 1; i < start + mid; i++) {
          if (wave[i - 1] < 0 && wave[i] >= 0) count++
        }
        return count
      }
      assert.ok(crossings(mid) > crossings(0))
    }
    assert.ok(makePop(rate, true).length < makePop(rate).length)
  }
})
