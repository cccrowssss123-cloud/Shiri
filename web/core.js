/* Pure calendar, storage and scheduling logic shared by macOS and the browser. */
const Shiri = (() => {
  'use strict'
  const pad = (n) => String(n).padStart(2, '0')
  const localDate = (now = new Date()) =>
    [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-')
  // Calendar arithmetic uses UTC noon so a DST transition never skips a date.
  const D = (d) => new Date(d + 'T12:00:00Z'),
    iso = (date) => date.toISOString().slice(0, 10)
  const shift = (d, n) => iso(new Date(+D(d) + n * 86400000))
  const daysSince = (d, ref) => Math.round((D(d) - D(ref)) / 86400000)
  const daynum = (d) => Number(d.slice(-2)),
    month = (d) => Number(d.slice(5, 7)),
    year = (d) => Number(d.slice(0, 4))
  const first = (d) => d.slice(0, 8) + '01',
    mon = (d) => shift(d, -((D(d).getUTCDay() + 6) % 7))
  const nthMonth = (d, n) => iso(new Date(Date.UTC(year(d), month(d) - 1 + n, 1, 12)))
  const shiftMonth = (d, n) =>
    shift(nthMonth(d, n), Math.min(daynum(d), daynum(shift(nthMonth(d, n + 1), -1))) - 1)
  const seq = (count, cb) => Array.from({ length: count }, (_, i) => cb(i))
  function monthGrid(d) {
    const start = mon(first(d))
    return seq(Math.ceil(daysSince(nthMonth(d, 1), start) / 7) * 7, (i) => shift(start, i))
  }
  const weekNo = (d) => 1 + Math.round(daysSince(mon(d), mon(year(shift(mon(d), 3)) + '-01-04')) / 7)
  const weekdays = '一二三四五六日',
    wd = (d) => '周' + weekdays[daysSince(d, mon(d))]
  const md = (d) => month(d) + '月' + daynum(d) + '日'
  const terms = ['上午', '下午', '晚上'],
    periodOf = (time) => (time < '12:00' ? 0 : time < '18:00' ? 1 : 2)
  const validDate = (d) =>
    typeof d === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(d) &&
    year(d) >= 1900 &&
    year(d) <= 2100 &&
    Number.isFinite(+D(d)) &&
    iso(D(d)) === d
  const validTime = (t) => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t)
  const defaults = () => ({
    projects: ['工作', '学习', '项目', '事务', '阅读', '生活'],
    notifications: false,
    alarm: '09:00',
    view: 'week',
  })
  const inQueue = (t, today) =>
    !t.done && !t.date && (t.kind === 'task' || (t.kind === 'goal' && t.focus <= today))
  function reminderList(tasks, filter = -1) {
    const key = (t) => (t.kind === 'wait' ? t.next : t.due)
    return tasks
      .filter((t) => (filter < 0 || t.p === filter) && !t.done && t.kind !== 'task')
      .reverse()
      .sort((a, b) => key(a).localeCompare(key(b)))
  }
  // Group by the day the user checked the task off, independent of schedule
  // changes. Older backups can contain completed tasks without a finish date.
  const completionDate = (t) => (validDate(t.finished) ? t.finished : 'undated')
  function completionHistory(tasks, today, { category = -1, query = '', month = '', day, page = 0 } = {}) {
    const needle = query.trim().toLowerCase()
    const byDate = new Map()
    for (let i = tasks.length - 1; i >= 0; i--) {
      const t = tasks[i]
      if (!t.done || (category >= 0 && t.p !== category)) continue
      if (needle && !t.name.toLowerCase().includes(needle) && !t.memo?.toLowerCase().includes(needle))
        continue
      const date = completionDate(t)
      if (!byDate.has(date)) byDate.set(date, [])
      byDate.get(date).push(t)
    }
    const dates = [...byDate.keys()]
      .filter((d) => d !== 'undated')
      .sort()
      .reverse()
    if (byDate.has('undated')) dates.push('undated')
    const months = [...new Set(dates.map((date) => date.slice(0, 7)))]
    const selected = month && (months.includes(month) ? month : months[0] || '')
    const start = shift(today, -6)
    const groups = []
    let rows = []
    let count = 0
    for (const date of dates) {
      const list = byDate.get(date)
      if (needle) {
        // Search all months, including tasks without a recorded date.
        for (const t of list) rows.push(t)
      } else {
        if (month ? date.slice(0, 7) !== selected : date < start || date > today) continue
        groups.push({ date, count: list.length })
      }
      count += list.length
    }
    const expanded = day === '' ? '' : (groups.find((g) => g.date === day)?.date ?? groups[0]?.date)
    if (!needle) rows = byDate.get(expanded) || []
    const size = 20
    const pages = Math.ceil(rows.length / size)
    const current = Math.max(0, Math.min(page, pages - 1))
    return {
      months,
      selected,
      groups,
      expanded,
      count,
      pages,
      page: current,
      items: rows.slice(current * size, (current + 1) * size),
    }
  }
  const projectNameLimit = 24
  function validProjects(names) {
    return (
      Array.isArray(names) &&
      names.length > 0 &&
      names.every((name) => typeof name === 'string' && name.trim() && name.length <= projectNameLimit) &&
      new Set(names.map((name) => name.trim())).size === names.length
    )
  }
  function validateTask(t, projects = defaults().projects) {
    if (
      !t ||
      !['task', 'wait', 'goal'].includes(t.kind) ||
      typeof t.name !== 'string' ||
      !t.name.trim() ||
      t.name.length > 68 ||
      !Number.isSafeInteger(t.id) ||
      t.id < 1 ||
      !Number.isInteger(t.p) ||
      t.p < 0 ||
      t.p >= projects.length ||
      (t.memo !== undefined && typeof t.memo !== 'string') ||
      (t.done !== undefined && typeof t.done !== 'boolean')
    )
      return false
    if (t.date !== undefined && t.date !== '' && !validDate(t.date)) return false
    if (
      t.time !== undefined &&
      t.time !== '' &&
      (!validTime(t.time) || !t.date || periodOf(t.time) !== t.slot)
    )
      return false
    if (t.kind === 'wait')
      return (
        !t.date &&
        validDate(t.next) &&
        validDate(t.since) &&
        Number.isInteger(t.asked) &&
        t.asked >= 0 &&
        (!t.lastAsked || validDate(t.lastAsked))
      )
    if (![0, 1, 2].includes(t.slot) || typeof t.time !== 'string' || typeof t.date !== 'string')
      return false
    return t.kind !== 'goal' || (validDate(t.focus) && validDate(t.due) && t.focus <= t.due)
  }
  function decode(text) {
    const data = JSON.parse(text)
    if (data?.version !== 1 || !Array.isArray(data.tasks)) throw Error('不支持的备份格式')
    const s = data.settings
    if (
      !s ||
      !validProjects(s.projects) ||
      !validTime(s.alarm) ||
      typeof s.notifications !== 'boolean' ||
      !['day', 'week', 'month'].includes(s.view)
    )
      throw Error('设置内容无效')
    if (
      !data.tasks.every((t) => validateTask(t, s.projects)) ||
      new Set(data.tasks.map((t) => t.id)).size !== data.tasks.length
    )
      throw Error('备份中的任务不完整，或编号重复')
    return data
  }
  function alarms(tasks, settings, now = new Date()) {
    if (!settings.notifications) return []
    const list = []
    for (const t of tasks) {
      if (t.done) continue
      const events = new Map()
      function add(day, time, text) {
        const at = day + 'T' + time
        if (day && new Date(at).getTime() > now.getTime())
          events.set(at, { id: 'shiri.' + t.id + '.' + at, at, title: text, body: t.name })
      }
      if (t.date && t.time) add(t.date, t.time, '日程提醒')
      if (t.kind === 'wait') add(t.next, settings.alarm, '今天跟进')
      if (t.kind === 'goal') {
        if (!t.date) add(t.focus, settings.alarm, '开始关注')
        if (shift(t.due, -1) >= t.focus) add(shift(t.due, -1), settings.alarm, '明天截止')
        add(t.due, settings.alarm, '今天截止')
      }
      list.push(...events.values())
    }
    return list.sort((a, b) => a.at.localeCompare(b.at))
  }

  // A deliberately small, offline grammar. Review every line before adding.
  function parseLine(line, base = localDate(), p = 0) {
    let [text, ...notes] = line.trim().split('|')
    text = text.trim()
    if (!text || text.length > 200) return null
    let kind = 'task',
      date = '',
      slot = 0,
      time = ''
    const type = text.match(/^(跟进|等待反馈|长期任务|截止|长期|普通任务|普通)\s*[:：]?\s*/)
    if (type) {
      kind = /跟进|等待/.test(type[1]) ? 'wait' : /普通/.test(type[1]) ? 'task' : 'goal'
      text = text.slice(type[0].length)
    }
    const relative = text.match(
      /^(今天|明天|后天|大后天|(\d{1,3}|[一二两三四五六七八九十])天后|(?:下周|这周|周)[一二三四五六日天])/,
    )
    const full = text.match(/^(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})日?/)
    if (relative) {
      const word = relative[1]
      if (word.includes('周')) {
        const n = weekdays.indexOf(word.slice(-1).replace('天', '日'))
        date = shift(mon(base), n + (word.startsWith('下') ? 7 : 0))
        if (word.startsWith('周') && date < base) date = shift(date, 7)
      } else {
        const token = relative[2]
        const count = token
          ? Number(token) || '零一二三四五六七八九十'.indexOf(token.replace('两', '二'))
          : ['今天', '明天', '后天', '大后天'].indexOf(word)
        date = shift(base, count)
      }
      text = text.slice(word.length).trim()
    } else if (full) {
      date = [full[1], pad(full[2]), pad(full[3])].join('-')
      text = text.slice(full[0].length).trim()
    }
    if (date && !validDate(date)) return null
    const part = text.match(/^(早上|上午|下午|晚上)/)
    if (part) {
      slot = terms.indexOf(part[1].replace('早上', '上午'))
      text = text.slice(part[0].length).trim()
    }
    const clock = text.match(/^(\d{1,2})[:：](\d{2})/)
    if (clock) {
      let h = +clock[1]
      if (slot > 0 && h < 12) h += 12
      time = pad(h) + ':' + clock[2]
      if (!validTime(time)) return null
      slot = periodOf(time)
      text = text.slice(clock[0].length).trim()
    }
    if (!date && (time || part)) date = base
    if (kind === 'task' && /^(提醒我|跟进|询问|问公司)/.test(text)) kind = 'wait'
    if (kind === 'task' && /^(提交|交付|截止)|截止$/.test(text)) kind = 'goal'
    text = text
      .replace(/^(提醒我|跟进|截止)\s*/, '')
      .replace(/截止$/, '')
      .trim()
    if (!text || text.length > 68 || (!date && kind !== 'task') || (kind !== 'task' && (part || time)))
      return null
    const item = { kind, name: text, memo: notes.join('|').trim(), p, done: false }
    if (kind === 'wait') return { ...item, since: base, next: date, asked: 0 }
    if (kind === 'goal')
      return {
        ...item,
        due: date,
        focus: shift(date, -Math.min(14, Math.max(0, daysSince(date, base)))),
        date: '',
        slot: 0,
        time: '',
      }
    return { ...item, date, slot, time }
  }
  return {
    localDate,
    D,
    iso,
    shift,
    daysSince,
    daynum,
    month,
    year,
    first,
    mon,
    nthMonth,
    shiftMonth,
    seq,
    monthGrid,
    weekNo,
    weekdays,
    wd,
    md,
    terms,
    periodOf,
    validDate,
    validTime,
    defaults,
    projectNameLimit,
    validProjects,
    validateTask,
    decode,
    alarms,
    reminderList,
    completionDate,
    completionHistory,
    inQueue,
    parseLine,
  }
})()
if (typeof module !== 'undefined') module.exports = Shiri
