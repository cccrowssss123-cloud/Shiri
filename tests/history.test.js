const { test } = require('node:test')
const assert = require('node:assert/strict')
const { completionHistory, shift, defaults, decode } = require('../web/core.js')

const today = '2027-01-03'
const done = (id, finished, fields = {}) => ({
  id,
  kind: 'task',
  name: '记录 ' + id,
  p: 0,
  date: '',
  slot: 1,
  time: '',
  done: true,
  finished,
  ...fields,
})
const records = [
  done(1, '2026-12-27', { memo: '上个月\nMeeting B' }),
  done(2, '2026-12-28', { p: 1, date: today }),
  done(3, today, { date: '2026-11-10', kind: 'goal', due: today, focus: '2026-11-09' }),
  done(4, '2027-01-02', { kind: 'wait', since: '2026-12-28', next: today, asked: 0 }),
  done(5, today, { p: 1, name: 'Meeting A' }),
  done(6, today, { done: false }),
  done(7, undefined),
]
const show = (options) => completionHistory(records, today, options)
const ids = (result) => result.items.map((t) => t.id)

test('recent completions span seven local dates, independent of the planned day, type and year', () => {
  const recent = show()
  assert.deepEqual(recent.groups, [
    { date: today, count: 2 },
    { date: '2027-01-02', count: 1 },
    { date: '2026-12-28', count: 1 },
  ])
  assert.equal(recent.count, 4)
  assert.equal(recent.expanded, today)
  assert.deepEqual(ids(recent), [5, 3])
  assert.deepEqual(ids(show({ day: '2027-01-02' })), [4])
  assert.deepEqual(ids(show({ day: '' })), [])
  assert.deepEqual(ids(show({ category: 1 })), [5])
  assert.equal(completionHistory(records, shift(today, 1)).count, 3)
  assert.equal(completionHistory(records, shift(today, 7)).count, 0)
  assert.equal(show({ category: 2 }).count, 0)
})

test('monthly archive covers every completion exactly once, including undated legacy records', () => {
  const before = JSON.stringify({ version: 1, tasks: records, settings: defaults() })
  const { months, selected } = show({ month: 'latest' })
  assert.deepEqual(months, ['2027-01', '2026-12', 'undated'])
  assert.equal(selected, '2027-01')
  assert.equal(show({ month: '2026-12' }).count, 2)
  assert.deepEqual(ids(show({ month: '2026-12', day: '2026-12-27' })), [1])
  assert.deepEqual(ids(show({ month: 'undated' })), [7])
  assert.deepEqual(
    ids(completionHistory([done(8, '2026-02-30'), done(9, 123)], today, { month: 'latest' })),
    [9, 8],
  )
  assert.equal(
    months.reduce((n, month) => n + show({ month }).count, 0),
    records.filter((t) => t.done).length,
  )
  assert.equal(JSON.stringify({ version: 1, tasks: records, settings: defaults() }), before)
  assert.equal(completionHistory(decode(before).tasks, today, { month: '2026-12' }).count, 2)
})

test('search covers titles and notes in all months and respects the selected category', () => {
  assert.deepEqual(ids(show({ query: '  meeTING ', month: '2027-01' })), [5, 1])
  assert.deepEqual(ids(show({ query: 'Meeting', category: 0 })), [1])
  assert.deepEqual(ids(show({ query: '上个月' })), [1])
  assert.deepEqual(ids(show({ query: '记录 7' })), [7])
  assert.deepEqual(ids(show({ query: '记录 6' })), [])
  assert.deepEqual(ids(show({ query: '  ' })), [5, 3])
})

test('large days and large searches only return a page, without skipped or duplicate tasks', () => {
  const many = Array.from({ length: 1203 }, (_, i) => done(i + 1, today))
  const result = completionHistory(many, today)
  assert.equal(result.pages, 61)
  assert.equal(result.items.length, 20)
  assert.equal(result.groups[0].count, 1203)
  assert.deepEqual(ids(completionHistory(many, today, { page: 999 })), [3, 2, 1])
  for (const [i, t] of many.entries()) t.finished = shift(today, -i)
  const found = Array.from({ length: result.pages }, (_, page) =>
    ids(completionHistory(many, today, { page, query: '记录' })),
  ).flat()
  assert.deepEqual(
    found,
    many.map((t) => t.id),
  )
  many[0].done = false
  assert.equal(completionHistory(many, today, { query: '记录' }).count, 1202)
  assert.equal(completionHistory(many, today).expanded, shift(today, -1))
})
