const test = require('node:test')
const assert = require('node:assert/strict')
const Engine = require('../engine.js')
const Translations = require('../translations.js')

const cues = [[2, 4, 'You made it!'], [5, 6, 'Bring the lamp'], [7, 9, 'to the pier.'], [11, 13, 'Good night.']]

test('SubRip accepts a BOM, Windows line endings and markup', () => {
  const raw = '\ufeff1\r\n00:00:02,000 --> 00:00:04,000\r\n<i>You made it!</i>\r\n'
  assert.deepEqual(Engine.srt(raw), cues.slice(0, 1))
  assert.equal(Engine.seconds('1:02:03.5'), 3723.5)
  assert.ok(Number.isNaN(Engine.seconds('2:67')))
})

test('the first line after a gap is the anchor for scrubbing', () => {
  assert.equal(Engine.cueAt(cues, 2), 0)
  assert.equal(Engine.cueAt(cues, 4), -1)
  assert.equal(Engine.anchor(cues, 4.2), 1)
  assert.equal(Engine.anchor(cues, 99), 3)
})

test('dragging selects dialogue without jitter or overshooting the list', () => {
  const gesture = { y: 200, step: 50, fraction: 0, index: 0 }
  assert.equal(Engine.slide(gesture, 150, 4), 1)
  assert.equal(Engine.slide(gesture, 153, 4), 1)
  assert.equal(Engine.slide(gesture, -400, 4), 3)
  assert.equal(Engine.slide(gesture, 500, 4), 0)
})

test('split dialogue uses the full clock and the forced wording', () => {
  const forced = [[52, 65, 'Bring the lamp to the pier!'], [100, 110, 'Good night.']]
  assert.deepEqual(Translations.pair(cues, forced).audio, [
    [5, 9, 'Bring the lamp to the pier!'], [11, 13, 'Good night.']
  ])
})

test('ambiguous and absent lines are never guessed', () => {
  const repeated = [...cues, [14, 16, 'Good night.']]
  assert.throws(() => Translations.pair(repeated, [[10, 11, 'Good night.']]), /No matching/)
  assert.throws(() => Translations.pair(cues, [[1, 2, 'No match']]), /No matching/)
})

test('the README example speaks two of nine lines on the full clock', () => {
  const fs = require('node:fs')
  const path = require('node:path')
  function read(kind) {
    const file = path.join(__dirname, '..', 'examples', 'after-sunset.' + kind + '.en.srt')
    return Engine.srt(fs.readFileSync(file, 'utf8'))
  }
  const full = read('full')
  const forced = read('forced')
  assert.equal(full.length, 9)
  assert.deepEqual(forced.map(row => row[0]), [38, 56])
  const result = Translations.pair(full, forced)
  assert.equal(result.total, 2)
  assert.deepEqual(result.audio, [
    [8, 12, 'Meet me by the last blue lamp.'],
    [26, 30, 'Leave the basket on the shore.']
  ])
})
