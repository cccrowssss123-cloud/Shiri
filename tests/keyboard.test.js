const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { runInNewContext } = require('node:vm')
const Shiri = require('../web/core.js')

// Exercise the editor's real listeners without loading or writing a planner.
// Stop at the first step of saveForm, before reading any draft values.
function editor() {
  const listeners = {}
  let attempts = 0
  const form = {
    reportValidity() {
      attempts++
      return false
    },
  }
  const overlay = {
    addEventListener: (type, handler) => (listeners[type] = handler),
    querySelector: (selector) => (selector === 'form' ? form : null),
  }
  const root = {
    addEventListener() {},
    querySelector: (selector) => (selector === '.sh-overlay' ? overlay : root),
  }
  const shiri = { postMessage: () => new Promise(() => {}) }
  runInNewContext(readFileSync(require.resolve('../web/app.js'), 'utf8'), {
    Shiri,
    document: { getElementById: () => root },
    window: { addEventListener() {}, webkit: { messageHandlers: { shiri } } },
  })
  function fire(type, props = {}) {
    const event = {
      ...props,
      preventDefault() {
        this.defaultPrevented = true
      },
    }
    listeners[type](event)
    return !!event.defaultPrevented
  }
  const enter = (name, props) => fire('keydown', { key: 'Enter', target: { name }, ...props })
  return { enter, fire, attempts: () => attempts }
}

test('plain Enter and implicit form submission never save a task', () => {
  const { enter, fire, attempts } = editor()
  enter('name')
  enter('name', { repeat: true })
  assert.equal(enter('memo'), false)
  assert.equal(fire('submit'), true)
  assert.equal(attempts(), 0)
})

test('IME confirmation and the Enter after composition stay in the editor', () => {
  const { enter, attempts } = editor()
  for (const props of [{ isComposing: true }, { keyCode: 229 }]) {
    assert.equal(enter('name', props), false)
    assert.equal(enter('name', { ...props, metaKey: true }), false)
    assert.equal(enter('memo', { ...props, ctrlKey: true }), false)
  }
  enter('name', { isComposing: false, keyCode: 13 })
  assert.equal(attempts(), 0)
})

test('explicit save shortcuts run validation once in task text fields only', () => {
  const { enter, attempts } = editor()
  assert.equal(enter('name', { metaKey: true }), true)
  enter('name', { metaKey: true, repeat: true })
  assert.equal(attempts(), 1)
  assert.equal(enter('memo', { ctrlKey: true }), true)
  enter('date', { ctrlKey: true })
  enter('name', { shiftKey: true })
  enter('name', { ctrlKey: true, defaultPrevented: true })
  assert.equal(attempts(), 2)
})
