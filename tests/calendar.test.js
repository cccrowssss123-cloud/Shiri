const { test } = require('node:test')
const assert = require('node:assert/strict')
const c = require('../web/core.js')
const today = '2025-12-15'
const task = (line, id = 1) => ({ ...c.parseLine(line, today), id })
const input = [
  task('明天下午 14:30 讨论提纲 | 先核对数据'),
  task('跟进 三天后 确认报价', 2),
  task('截止 30天后 提交报告', 3),
  task('截止 30天后 更新文档', 4),
]
const settings = c.defaults()
test('week boundaries, leap years and ISO weeks', () => {
  assert.equal(c.mon('2025-01-01'), '2024-12-30')
  assert.equal(c.weekNo('2024-12-30'), 1)
  assert.equal(c.shiftMonth('2024-01-31', 1), '2024-02-29')
  assert.equal(c.shift('2024-02-29', 1), '2024-03-01')
  assert.equal(c.shift('2025-03-09', 1), '2025-03-10')
  assert.equal(c.monthGrid('2025-03-11').length, 42)
  assert.equal(c.validDate('2025-02-29'), false)
})
test('quick entry preserves notes and separates dates from deadlines', () => {
  assert.ok(input.every(c.validateTask))
  assert.equal(input[0].time, '14:30')
  assert.equal(input[0].memo, '先核对数据')
  assert.equal(input[1].next, '2025-12-18')
  assert.equal(input[2].due, '2026-01-14')
  assert.equal(input[2].date, '')
  assert.equal(task('下周五晚上 7:30 看书').time, '19:30')
  assert.equal(task('下周五晚上 7:30 看书').date, '2025-12-26')
  assert.equal(c.parseLine('2025-02-29 测试', today), null)
  assert.equal(c.parseLine('跟进 未指定日期', today), null)
})
test('reminders include all unresolved items even with identical or distant deadlines', () => {
  assert.deepEqual(
    c.reminderList(input).map((t) => t.id),
    [2, 4, 3],
  )
  assert.equal(c.reminderList([...input, task('截止 90天后 总结', 5)]).length, 4)
  assert.equal(c.reminderList(input.map((t) => ({ ...t, done: true }))).length, 0)
  assert.equal(c.reminderList(input, 1).length, 0)
  assert.equal(c.inQueue(input[2], today), false)
  assert.equal(c.inQueue(input[2], input[2].focus), true)
  assert.equal(c.inQueue({ ...input[2], date: today }, input[2].focus), false)
})
test('only future, uncompleted notifications are emitted and overlapping milestones coalesce', () => {
  const on = { ...settings, notifications: true }
  const now = new Date(2025, 11, 15, 8, 59)
  assert.deepEqual(c.alarms(input, settings, now), [])
  const a = c.alarms(input, on, now)
  assert.equal(a.length, 8)
  assert.equal(new Set(a.map((v) => v.id)).size, 8)
  assert.equal(a[0].at, '2025-12-16T14:30')
  assert.equal(a[1].at, '2025-12-18T09:00')
  assert.equal(c.alarms([task('截止 明天 测试')], on, now).length, 2)
  assert.equal(c.alarms([task('截止 今天 测试')], on, now).length, 1)
  assert.deepEqual(
    c.alarms(
      input.map((t) => ({ ...t, done: true })),
      on,
      now,
    ),
    [],
  )
  assert.deepEqual(c.alarms(input, on, new Date(2026, 2, 1)), [])
})
test('backup validates before restore, preserves multiline notes, rejects malformed IDs and dates', () => {
  const saved = { version: 1, tasks: input.map((t) => ({ ...t, memo: '一\n二 <img>' })), settings }
  assert.deepEqual(c.decode(JSON.stringify(saved)), saved)
  for (const tasks of [
    [input[0], input[0]],
    [{ ...input[2], due: '2026-02-30' }],
    [{ ...input[0], time: '25:01' }],
    [{ ...input[0], p: 6 }],
  ]) {
    assert.throws(() => c.decode(JSON.stringify({ ...saved, tasks })))
  }
  assert.throws(() => c.decode('{}'))
})
