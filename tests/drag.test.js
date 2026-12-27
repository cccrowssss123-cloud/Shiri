const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { runInNewContext } = require('node:vm')
const Shiri = require('../web/core.js')
const app = readFileSync(require.resolve('../web/app.js'), 'utf8')

// Use the actual pointer handlers, week markup and persistence path. Replace
// geometry and time so a motionless pointer can dwell at an edge in Node.
function planner({ view = 'week', compact = false, task = {} } = {}) {
  const today = '2026-12-27'
  const timers = new Map()
  const writes = []
  const original = {
    id: 1,
    name: '读书',
    memo: '第二章',
    p: 0,
    kind: 'task',
    date: today,
    slot: 0,
    time: '09:00',
    ...task,
  }
  let raw = JSON.stringify({ version: 1, settings: { ...Shiri.defaults(), view }, tasks: [original] })
  function node() {
    const listeners = {}
    return {
      addEventListener(type, fn) {
        listeners[type] = fn
      },
      fire(type, props = {}) {
        listeners[type]?.({ pointerId: 1, preventDefault() {}, ...props })
      },
      classList: { add() {}, remove() {}, contains: () => false },
      style: { setProperty() {} },
      setAttribute() {},
      removeAttribute() {},
      append() {},
      remove() {},
    }
  }
  const root = node(),
    surface = node(),
    overlay = node(),
    toast = node(),
    board = node(),
    window = node()
  const source = {
    ...node(),
    dataset: { move: '1' },
    isConnected: true,
    cloneNode: node,
    closest: (s) => (s === '[data-move]' ? source : null),
    getBoundingClientRect: () => ({ left: 700, top: 200, width: 100 }),
  }
  const rect = { top: 100, bottom: 700, left: compact ? 0 : 200, right: 1000, width: compact ? 1000 : 800 }
  const grid = { getBoundingClientRect: () => rect }
  const elements = {
    '.sh-window': surface,
    '.sh-board': board,
    '.sh-overlay': overlay,
    '.sh-toast': toast,
    '.sh-main': grid,
    '.sh-miniweek': grid,
    '.sh-table': compact ? { getBoundingClientRect: () => ({ width: 0 }) } : grid,
    '.sh-toolbar h1': node(),
  }
  root.querySelector = board.querySelector = (s) => elements[s]
  board.querySelectorAll = () => []
  board.setPointerCapture = (id) => assert.equal(id, 1)
  board.contains = (el) => el.generation === board.innerHTML
  let html = ''
  Object.defineProperty(board, 'innerHTML', {
    get: () => html,
    set: (v) => {
      if (html) source.isConnected = false
      html = v
    },
  })
  const dates = () =>
    [...html.matchAll(/data-target="([^"]+)" data-slot="0"/g)].slice(0, 7).map((m) => m[1])
  function elementFromPoint(x, y) {
    if (x < rect.left || x >= rect.right || y < 180 || y >= rect.bottom) return null
    const slot = y >= 400 ? '1' : '0'
    const target = { ...node(), generation: html, dataset: { target: dates()[x > 900 ? 6 : 0], slot } }
    return { closest: () => target }
  }
  runInNewContext(app, {
    Shiri: { ...Shiri, localDate: () => today },
    window,
    document: { getElementById: () => root, createElement: node, addEventListener() {}, elementFromPoint },
    innerWidth: 1000,
    innerHeight: 800,
    localStorage: {
      getItem: () => raw,
      setItem(key, value) {
        if (key === 'shiri.v1') {
          raw = value
          writes.push(JSON.parse(value).tasks[0])
        }
      },
    },
    setInterval() {},
    setTimeout(fn, ms) {
      timers.set(fn, ms)
      return fn
    },
    clearTimeout(fn) {
      timers.delete(fn)
    },
  })
  assert.ok(window.shiriAction)
  board.fire('pointerdown', { target: source, isPrimary: true, button: 0, clientX: 735, clientY: 225 })
  return {
    dates,
    writes,
    original,
    board,
    window,
    move: (clientX, clientY = 225) => root.fire('pointermove', { clientX, clientY }),
    release: (clientX, clientY = 225) => window.fire('pointerup', { clientX, clientY }),
    tick(ms = 500) {
      for (const [fn, delay] of [...timers]) {
        if (delay > ms) timers.set(fn, delay - ms)
        else if (timers.delete(fn)) fn()
      }
    },
  }
}

test('right edge previews one week, keeps the card until drop, and undo returns to the original week', () => {
  const p = planner()
  p.move(990)
  p.tick(300)
  assert.equal(p.dates()[0], '2026-12-21')
  p.move(992)
  p.tick(149)
  assert.equal(p.dates()[0], '2026-12-21')
  p.tick(1)
  assert.equal(p.dates()[0], '2026-12-28')
  p.move(999)
  p.tick(2000)
  assert.equal(p.dates()[6], '2027-01-03')
  assert.equal(p.writes.length, 0)
  p.move(350)
  p.release(350)
  assert.deepEqual(p.writes, [{ ...p.original, date: '2026-12-28' }])
  p.window.shiriAction('undo')
  assert.equal(p.dates()[0], '2026-12-21')
  assert.deepEqual(p.writes[1], p.original)
})

test('move away and re-enter to cross multiple weeks, then drop in a different time period', () => {
  const p = planner()
  for (let i = 0; i < 2; i++) {
    p.move(500)
    p.move(980)
    p.tick()
  }
  assert.equal(p.dates()[0], '2027-01-04')
  p.release(350, 480)
  assert.deepEqual(p.writes, [{ ...p.original, date: '2027-01-04', slot: 1, time: '' }])
})

test('left edge works for the wide and compact calendar, including an unscheduled task', () => {
  for (const compact of [false, true]) {
    const p = planner({ compact, task: { date: '', time: '' } })
    p.move(compact ? 4 : 205)
    p.tick()
    p.move(350)
    p.release(350)
    assert.equal(p.writes[0].date, '2026-12-14')
  }
})

test('brief edge contact, the sidebar and toolbar do not turn the week', () => {
  const p = planner()
  p.move(988)
  p.tick(200)
  for (const [x, y] of [
    [910, 200],
    [190, 200],
    [991, 30],
    [990, 750],
  ]) {
    p.move(x, y)
    p.tick()
  }
  assert.equal(p.dates()[0], '2026-12-21')
  p.move(990, 480)
  p.release(990, 480)
  p.tick()
  assert.deepEqual(p.writes, [{ ...p.original, slot: 1, time: '' }])
  for (const view of ['month', 'day']) {
    const other = planner({ view })
    const initial = other.board.innerHTML
    other.move(995)
    other.tick()
    assert.equal(other.board.innerHTML, initial)
  }
})

test('releasing at the turned edge, Escape, cancellation, capture loss and blur leave no delayed moves', () => {
  for (const cancel of [
    (p) => p.release(990),
    (p) => p.release(400, 20),
    (p) => p.window.fire('keydown', { key: 'Escape' }),
    (p) => p.window.fire('pointercancel'),
    (p) => p.board.fire('lostpointercapture', { target: p.board }),
    (p) => p.window.fire('blur'),
  ]) {
    const p = planner()
    p.move(990)
    p.tick()
    cancel(p)
    p.release(500)
    p.tick()
    assert.equal(p.dates()[0], '2026-12-21')
    assert.equal(p.writes.length, 0)
  }
  const p = planner()
  p.move(990)
  p.window.fire('blur')
  p.tick()
  assert.equal(p.dates()[0], '2026-12-21')
})

test('a deadline blocks a cross-week drop without leaving a stale preview', () => {
  const p = planner({ task: { kind: 'goal', due: '2026-12-27', focus: '2026-12-21' } })
  p.move(990)
  p.tick()
  p.move(350)
  p.release(350)
  assert.equal(p.writes.length, 0)
  assert.equal(p.dates()[0], '2026-12-21')
})
