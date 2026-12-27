;(() => {
  'use strict'
  const root = document.getElementById('shiri')
  const q = (sel, el = root) => el.querySelector(sel)
  const surface = q('.sh-window'),
    board = q('.sh-board'),
    overlay = q('.sh-overlay'),
    toast = q('.sh-toast')
  const shapes = {
    settings:
      'M4 7h3m4 0h9M4 17h9m4 0h3M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    left: 'M14.5 5.5 8 12l6.5 6.5',
    right: 'm9.5 5.5 6.5 6.5-6.5 6.5',
    plus: 'M12 5v14M5 12h14',
    x: 'M6 6l12 12M6 18 18 6',
    check: 'm5 12 4.5 4.5 9.5-10',
    search: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0M16 16l5 5',
    clock: 'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M12 6.5V12l4 2.5',
    inbox:
      'M2.5 12.5 6 4.8c.2-.5.7-.8 1.3-.8h9.4c.6 0 1.1.3 1.3.8l3.5 7.7V18a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2zM2.5 12.5H8l2 3h4l2-3h5.5',
    pane: 'M4.5 4h15a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M9 4v16',
    bell: 'M5 10a7 7 0 0 1 14 0c0 5 2.5 5 2 7.2-.2.5-.7.8-1.3.8H4.3c-.6 0-1.1-.3-1.3-.8C2.5 15 5 15 5 10M10 21a3 3 0 0 0 4 0M12 2v1',
    flag: 'M5 21V4c5-4 9 4 15 0v11c-6 4-10-4-15 0',
    memo: 'M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5V15l-6 6H6.5A2.5 2.5 0 0 1 4 18.5zM14 21v-4a2 2 0 0 1 2-2h4M8 8h8m-8 4h5',
    chat: 'M8 19 3 22l1.5-5A9 9 0 0 1 3 11.5C3 6.6 7 3 12.2 3 17.9 3 22 6.6 22 11.5S17.9 20 12.2 20A12 12 0 0 1 8 19ZM8 10h9M8 14h5',
    hour: 'M5.5 2.7h13m-13 18.6h13M7 3v4c0 2 5 5 5 5s5-3 5-5V3M7 21v-4c0-2 5-5 5-5s5 3 5 5v4M8.5 7h7',
    sunup: 'M2 17h20M5 21h14M6.5 17a5.5 5.5 0 1 1 11 0M12 8V2m-3 3 3-3 3 3M3 9l2 2m16-2-2 2',
    sun: 'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 1v2.4M12 20.6V23M1 12h2.4m17.2 0H23M4.2 4.2l1.7 1.7m12.2 12.2 1.7 1.7m0-15.6-1.7 1.7M5.9 18.1l-1.7 1.7',
    moon: 'M20.5 14.5a9.3 9.3 0 0 1-11-11 9 9 0 1 0 11 11ZM17 2v6M14 5h6m1 4v2m-1-1h2',
    calendar:
      'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M7 3v4m10-4v4M3 10h18m-13 5h2',
    grip: 'M9 5v.2M15 5v.2M9 12v.2M15 12v.2M9 19v.2M15 19v.2',
  }
  const icon = (name, extra = '') =>
    '<svg class="si ' +
    extra +
    '" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="' +
    (name === 'grip' ? 3.4 : 1.8) +
    '"><path d="' +
    shapes[name] +
    '"/></svg>'
  const logo =
    '<svg class="sh-logo" aria-hidden="true" viewBox="0 0 36 36" fill="none"><defs><linearGradient id="shiri-sky" x1="4" x2="19" y1="0" y2="36" gradientUnits="userSpaceOnUse"><stop stop-color="#63aaff"/><stop offset="1" stop-color="#2261e9"/></linearGradient></defs><rect width="36" height="36" rx="10" fill="url(#shiri-sky)"/><path d="M7 13.5Q7 10 10.5 10H26q3 0 3 3v12q0 3-3 3H10q-3 0-3-3Z" fill="#fff"/><circle cx="20" cy="19.5" r="5.5" fill="#ffb747"/><path d="M7 23q7-6 15 0 3 2 7-2v4q0 3-3 3H10q-3 0-3-3Z" fill="#b2d9ff"/><path d="M9 27q10-1 16-6l4-3v7q0 3-3 3H10Z" fill="#e7f5ff"/><path d="M12 7v5m12-5v5" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>'
  const esc = (v) =>
    String(v ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    )
  const btn = (action, content, cls = '', label = '', extra = '') =>
    '<button type="button" data-act="' +
    esc(action) +
    '" class="' +
    cls +
    '" ' +
    (label ? 'aria-label="' + esc(label) + '" ' : '') +
    extra +
    '>' +
    content +
    '</button>'
  const ib = (action, name, label, cls = '') => btn(action, icon(name), 'sh-icon ' + cls, label)
  const {
    localDate,
    shift,
    daysSince,
    daynum,
    month,
    year,
    mon,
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
  } = Shiri
  let today = localDate()
  const days = (d, ref = today) => daysSince(d, ref)
  const when = (d) => (days(d) === 0 ? '今天' : days(d) === 1 ? '明天' : md(d))
  const longDate = (d) => (year(d) !== year(today) ? year(d) + '年' : '') + md(d) + ' · ' + wd(d)
  let settings = Shiri.defaults()
  let projects = settings.projects.map(esc)
  const palette = [
    ['#508cf7', '#e6f0ff', '#244f96', '#20395a', '#b6d6ff'],
    ['#39b38f', '#ddf5eb', '#12694f', '#163e37', '#9be7ce'],
    ['#9675e4', '#eee8ff', '#5d3fa2', '#3e3059', '#d6bfff'],
    ['#f19a49', '#fff0db', '#955014', '#4f3726', '#ffce97'],
    ['#3eb3cb', '#ddf4fa', '#146177', '#203f4b', '#a4e7f5'],
    ['#ed809f', '#ffe9f0', '#a34062', '#522d3d', '#ffc1d3'],
  ]
  const hue = (p) => {
    // Keep the original six colors. A new color is stable across restarts and renames.
    if (p >= palette.length) {
      const h = (355 + (p - palette.length) * 137.508) % 360
      return (
        '--color:hsl(' +
        h +
        ' 64% 54%);' +
        '--tint:light-dark(hsl(' +
        h +
        ' 75% 94%),hsl(' +
        h +
        ' 36% 23%));' +
        '--deep:light-dark(hsl(' +
        h +
        ' 64% 26%),hsl(' +
        h +
        ' 78% 85%))'
      )
    }
    const [c, t, i, dt, di] = palette[p]
    return (
      '--color:' + c + ';--tint:light-dark(' + t + ',' + dt + ');--deep:light-dark(' + i + ',' + di + ')'
    )
  }
  const dot = (p) => '<i class="sh-dot" style="' + hue(p) + '"></i>'

  const config = { radius: 9, spacing: 'normal', mini: true, finished: true }
  let tasks = [],
    view = 'week',
    anchor = today,
    preview = today,
    filter = -1,
    folded = false,
    back = null,
    undo = null,
    popTimer = 0,
    drag = null,
    blockClick = false
  const find = (id) => tasks.find((t) => t.id === Number(id))
  const matches = (t) => filter < 0 || filter === t.p
  const listed = (t) => matches(t) && (config.finished || !t.done)
  const inQueue = (t) => Shiri.inQueue(t, today)
  const pool = () => tasks.filter((t) => matches(t) && inQueue(t))
  const ordered = (arr, key) =>
    arr.sort((a, b) => String(a[key] || '99').localeCompare(String(b[key] || '99')))
  const special = (kind) =>
    ordered(
      tasks.filter((t) => matches(t) && !t.done && t.kind === kind),
      kind === 'goal' ? 'due' : 'next',
    )
  const overdue = () => tasks.filter((t) => matches(t) && t.date && t.date < today && !t.done)
  const sortTime = (arr) =>
    arr.sort((a, b) => a.slot - b.slot || (a.time || '99').localeCompare(b.time || '99'))
  const perDay = (d) => sortTime(tasks.filter((t) => listed(t) && t.date === d))
  const reminders = (d) =>
    special('wait')
      .filter((t) => t.next === d)
      .concat(special('goal').filter((t) => t.due === d || (t.focus === d && !t.date)))
  const countdown = (t) => {
    const n = days(t.due)
    return n < 0 ? '逾期 ' + -n + ' 天' : n === 0 ? '今天截止' : '剩 ' + n + ' 天'
  }
  const label = (t) => {
    const goal = t.kind === 'goal',
      n = days(goal ? t.due : t.next)
    return (
      '<span class="sh-label ' +
      (n < 0 ? 'late' : goal ? (n <= 3 ? 'goal late' : 'goal') : '') +
      '">' +
      icon(goal ? 'flag' : 'hour') +
      (goal ? countdown(t) : n < 0 ? '已过 ' + -n + ' 天' : when(t.next) + '跟进') +
      '</span>'
    )
  }
  const memoIcon = (t) => (t.memo ? icon('memo', 'sh-memo-icon') : '')
  const memoAlt = (t) => (t.memo ? '，有备注' : '')
  const taskText = (t) => esc(t.name) + memoIcon(t)
  const remButton = (t, marker = '') =>
    btn('open:' + t.id, (marker || label(t)) + '<span>' + taskText(t) + '</span>', 'sh-rem')
  const badge = (n) => '<span class="sh-badge">' + n + '</span>'
  const controls = (names, values, chosen, prefix, extra = '') =>
    '<div class="sh-switch ' +
    extra +
    '">' +
    names
      .map((n, i) =>
        btn(prefix + ':' + values[i], n, '', '', 'aria-pressed="' + (chosen === values[i]) + '"'),
      )
      .join('') +
    '</div>'
  function mini() {
    return (
      '<div class="sh-mini"><div class="sh-mini-title"><strong>' +
      year(preview) +
      '年' +
      month(preview) +
      '月</strong><span class="sh-spacer"></span>' +
      ib('mini:-1', 'left', '小月历上个月') +
      ib('mini:1', 'right', '小月历下个月') +
      '</div><div class="sh-dates">' +
      [...weekdays].map((n) => '<span class="wd">' + n + '</span>').join('') +
      monthGrid(preview)
        .map((d) => {
          const active = view === 'week' ? mon(d) === mon(anchor) : d === anchor
          return btn(
            'goto:' + d,
            '<span>' + daynum(d) + '</span>',
            'sh-date' +
              (d === today ? ' now' : '') +
              (active ? ' active' : '') +
              (view !== 'week' ? ' single' : '') +
              (month(d) !== month(preview) ? ' out' : ''),
            year(d) + '年' + md(d),
            'data-target="' + d + '"',
          )
        })
        .join('') +
      '</div></div>'
    )
  }
  function queue() {
    const arr = pool()
    return (
      '<div class="sh-zonehead"><h2>' +
      icon('inbox') +
      '待安排 ' +
      badge(arr.length) +
      '</h2><span class="sh-spacer"></span>' +
      ib('new:task', 'plus', '添加待安排任务') +
      '</div><div class="sh-queue" data-target="pool">' +
      (arr
        .map(
          (t) =>
            '<div class="sh-loose" data-move="' +
            t.id +
            '" style="' +
            hue(t.p) +
            '">' +
            dot(t.p) +
            btn(
              'open:' + t.id,
              esc(t.name),
              '',
              t.name + '，' + projects[t.p] + memoAlt(t) + '，安排或编辑',
            ) +
            memoIcon(t) +
            icon('grip', 'grip') +
            '</div>',
        )
        .join('') || btn('new:task', '＋ 添加待办', 'sh-add-task')) +
      '</div>'
    )
  }
  function links() {
    const finishedToday = tasks.filter((t) => matches(t) && t.done && t.finished === today).length
    return (
      ['wait', 'goal']
        .map((k, i) =>
          btn(
            'list:' + k,
            icon(i ? 'flag' : 'hour') +
              (i ? '长期任务' : '等待反馈') +
              badge(special(k).length) +
              icon('right'),
            'sh-kind',
          ),
        )
        .join('') +
      btn('history', icon('check') + '已完成' + badge('今天 ' + finishedToday) + icon('right'), 'sh-kind')
    )
  }
  function aside() {
    return (
      '<aside class="sh-aside"><div class="sh-brand">' +
      logo +
      '<strong>拾日</strong><span class="sh-spacer"></span>' +
      ib('fold', 'pane', '收起侧栏') +
      '</div>' +
      mini() +
      '<section class="sh-zone">' +
      queue() +
      '</section><div class="sh-links">' +
      links() +
      '</div><section class="sh-zone sh-tags"><div class="sh-category-head"><h2>我的分类</h2>' +
      ib('add-category', 'plus', '添加分类') +
      '</div><div class="sh-tag-grid">' +
      projects
        .map((name, p) =>
          btn(
            'filter:' + p,
            (filter === p ? icon('check') : dot(p)) + name,
            'sh-category' + (filter === p ? ' picked' : ''),
            '筛选' + settings.projects[p],
            'style="' + hue(p) + '" aria-pressed="' + (filter === p) + '"',
          ),
        )
        .join('') +
      '</div></section></aside>'
    )
  }
  function toolbar() {
    let title = year(anchor) + '年' + month(anchor) + '月',
      subtitle = ''
    if (view === 'week') {
      const a = mon(anchor),
        b = shift(a, 6)
      title = md(a) + ' – ' + (month(a) !== month(b) ? md(b) : daynum(b) + '日')
      subtitle = '第 ' + weekNo(a) + ' 周'
    }
    if (view === 'day') {
      title = md(anchor) + ' ' + wd(anchor)
      subtitle = year(anchor) + '年'
    }
    const name = { day: '天', week: '周', month: '月' }[view]
    return (
      '<header class="sh-toolbar">' +
      (folded ? ib('fold', 'pane', '展开侧栏', 'sh-panes') : '') +
      '<h1>' +
      title +
      '</h1>' +
      (subtitle ? '<span class="sh-weekno">' + subtitle + '</span>' : '') +
      '<div class="sh-navigation">' +
      ib('nav:-1', 'left', '上一' + name) +
      btn('today', '今天', 'sh-action') +
      ib('nav:1', 'right', '下一' + name) +
      '</div>' +
      '<div class="sh-controls">' +
      controls(['日', '周', '月'], ['day', 'week', 'month'], view, 'view') +
      ib('settings', 'settings', '设置与备份') +
      btn('new:task', icon('plus') + '新建任务', 'sh-primary') +
      '</div></header>'
    )
  }
  function eventCard(t) {
    return (
      '<div class="sh-event' +
      (t.done ? ' done' : '') +
      '" style="' +
      hue(t.p) +
      '" data-move="' +
      t.id +
      '">' +
      btn(
        'open:' + t.id,
        taskText(t),
        'sh-event-title',
        t.name + '，' + projects[t.p] + '，' + md(t.date) + terms[t.slot] + t.time + memoAlt(t),
      ) +
      '<span class="sh-meta">' +
      (t.time ? icon('clock') + t.time : t.kind === 'goal' ? icon('flag') + md(t.due) : projects[t.p]) +
      '</span>' +
      btn(
        'check:' + t.id,
        '<span>' + icon('check') + '</span>',
        'sh-check',
        (t.done ? '取消完成' : '完成') + t.name,
        'aria-pressed="' + !!t.done + '"',
      ) +
      '</div>'
    )
  }
  function slot(d, s) {
    const arr = perDay(d).filter((t) => t.slot === s)
    return (
      '<div class="sh-slot' +
      (d === today ? ' now' : '') +
      '" data-target="' +
      d +
      '" data-slot="' +
      s +
      '">' +
      arr.map(eventCard).join('') +
      btn('new:task:' + d + ':' + s, icon('plus'), 'sh-addzone', '在' + md(d) + terms[s] + '新建任务') +
      '</div>'
    )
  }
  function period(s) {
    return (
      '<div class="sh-period"><span style="color:' +
      ['#ee993c', '#e9a021', '#8581da'][s] +
      '">' +
      icon(['sunup', 'sun', 'moon'][s]) +
      '</span>' +
      terms[s] +
      '</div>'
    )
  }
  const dayHead = (d, i) =>
    btn(
      'day:' + d,
      '<span>' + wd(d) + '</span><strong>' + daynum(d) + '</strong>',
      'sh-dayhead' + (d === today ? ' now' : '') + (i > 4 ? ' end' : ''),
      '查看' + md(d) + wd(d),
    )
  function weekPage() {
    const dates = seq(7, (i) => shift(mon(anchor), i))
    return (
      '<div class="sh-table"><div></div>' +
      dates.map(dayHead).join('') +
      terms.map((t, s) => period(s) + dates.map((d) => slot(d, s)).join('')).join('') +
      '</div>' +
      '<div class="sh-miniweek"><div class="sh-listday"><div></div>' +
      terms.map((t, s) => period(s)).join('') +
      '</div>' +
      dates
        .map(
          (d, i) =>
            '<div class="sh-listday">' +
            dayHead(d, i) +
            terms.map((t, s) => slot(d, s)).join('') +
            '</div>',
        )
        .join('') +
      '</div>'
    )
  }
  function dayPage() {
    const events = reminders(anchor)
    return (
      '<div class="sh-single">' +
      (events.length
        ? '<div class="sh-single-rem">' +
          events
            .map((t) =>
              remButton(
                t,
                t.focus === anchor && t.due !== anchor ? '<span class="sh-label goal">开始关注</span>' : '',
              ),
            )
            .join('') +
          '</div>'
        : '') +
      terms.map((t, s) => '<div class="sh-single-row">' + period(s) + slot(anchor, s) + '</div>').join('') +
      '</div>'
    )
  }
  function monthPage() {
    return (
      '<div class="sh-month">' +
      [...weekdays].map((w) => '<div class="sh-monthwd">周' + w + '</div>').join('') +
      monthGrid(anchor)
        .map((d) => {
          const todos = perDay(d),
            marks = reminders(d).filter((t) => !todos.includes(t) || t.due === d)
          return (
            '<div data-target="' +
            d +
            '" class="sh-monthcell' +
            (month(d) !== month(anchor) ? ' out' : '') +
            (d === today ? ' now' : '') +
            '">' +
            btn('day:' + d, daynum(d), 'sh-monthdate', '查看' + md(d)) +
            marks
              .map((t) => {
                const info = (t.kind === 'wait' ? '跟进' : t.due === d ? '截止' : '关注') + ' · ' + t.name
                return btn(
                  'open:' + t.id,
                  icon(t.kind === 'wait' ? 'hour' : 'flag') +
                    '<span>' +
                    esc(t.kind === 'wait' ? t.name : info) +
                    memoIcon(t) +
                    '</span>',
                  'sh-tiny',
                  info + memoAlt(t),
                  'style="' + hue(t.kind === 'wait' ? 3 : 2) + '"',
                )
              })
              .join('') +
            todos
              .map((t) =>
                btn(
                  'open:' + t.id,
                  (t.done ? icon('check') : dot(t.p)) + '<span>' + taskText(t) + '</span>',
                  'sh-tiny' + (t.done ? ' done' : ''),
                  t.name + '，' + terms[t.slot] + memoAlt(t),
                  'data-move="' + t.id + '" style="' + hue(t.p) + '"',
                ),
              )
              .join('') +
            btn('new:task:' + d + ':0', icon('plus'), 'sh-addzone', '在' + md(d) + '新建任务') +
            '</div>'
          )
        })
        .join('') +
      '</div>'
    )
  }
  function remindersBar() {
    const list = Shiri.reminderList(tasks, filter)
    return (
      '<div class="sh-foot"><h2>' +
      icon('bell') +
      '提醒 ' +
      badge(list.length) +
      '</h2><span class="sh-div"></span><div class="sh-reminders">' +
      (list.map((t) => remButton(t)).join('') || '<span class="sh-note">暂无提醒</span>') +
      '</div>' +
      btn('list:all', '管理' + icon('right'), 'sh-txt', '管理全部提醒') +
      '</div>'
    )
  }
  function paint() {
    const expired = overdue()
    root.style.setProperty('--radius', config.radius + 'px')
    root.style.setProperty('--row', config.spacing === 'tight' ? '128px' : 'clamp(148px,14.1cqi,196px)')
    board.className = 'sh-board' + (folded ? ' folded' : '') + (config.mini ? '' : ' noclock')
    board.innerHTML =
      (folded ? '' : aside()) +
      '<div class="sh-main">' +
      toolbar() +
      '<div class="sh-phone"><div class="sh-phonebar">' +
      queue() +
      '<div class="sh-mobile-links">' +
      links() +
      '</div></div></div>' +
      (filter >= 0
        ? '<div class="sh-filter">' +
          dot(filter) +
          projects[filter] +
          btn('filter:-1', '显示全部分类') +
          '</div>'
        : '') +
      (expired.length
        ? '<div class="sh-overdue">此前有 ' +
          expired.length +
          ' 项未完成' +
          btn('list:late', '重新安排' + icon('right'), 'sh-txt') +
          '</div>'
        : '') +
      { week: weekPage, month: monthPage, day: dayPage }[view]() +
      '<p class="sh-notification-hint" ' +
      (reminderMessage ? '' : 'hidden') +
      '>' +
      esc(reminderMessage) +
      '</p>' +
      remindersBar() +
      '</div>'
  }
  // State is private to the current installation. No background network calls.
  const bridge = window.webkit?.messageHandlers?.shiri
  const native = (op, args = {}) => bridge.postMessage({ op, ...args })
  const key = 'shiri.v1',
    problem = document.getElementById('problem')
  let persisted = '',
    lastBrowserValue = null,
    revision = 0,
    reminderMessage = '',
    ready = false,
    writing = false
  function warn(text) {
    problem.textContent = text
    problem.hidden = !text
  }
  function applyData(data) {
    tasks = data.tasks
    settings = data.settings
    projects = settings.projects.map(esc)
    view = settings.view
    filter = -1
    preview = anchor = today
  }
  function serialize() {
    return JSON.stringify({ version: 1, settings, tasks })
  }
  async function reconcile() {
    if (!bridge) return
    const items = Shiri.alarms(tasks, settings)
    try {
      const result = await native('alarms', { enabled: settings.notifications, items })
      if (result === 'stale') return
      reminderMessage =
        result === 'denied'
          ? '请在系统设置的通知中允许「拾日」发送通知。'
          : items.length > 60
            ? '已安排最近 60 条通知，打开应用会继续补充。'
            : ''
    } catch (error) {
      reminderMessage = '通知未能更新。' + error.message
    }
    const hint = q('.sh-notification-hint')
    if (hint) {
      hint.textContent = reminderMessage
      hint.hidden = !reminderMessage
    }
  }
  async function persist(restore = false) {
    if (!ready) return
    const text = serialize()
    if (text === persisted && !restore && !writing) return
    writing = true
    const current = ++revision
    try {
      Shiri.decode(text)
      if (bridge) await native('save', { text, restore })
      else {
        const existing = localStorage.getItem(key)
        if (existing !== lastBrowserValue) throw Error('其他窗口已更新此日历，请先导出当前内容。')
        if (existing) localStorage.setItem(key + (restore ? '.beforeImport' : '.previous'), existing)
        localStorage.setItem(key, text)
        lastBrowserValue = text
      }
      if (current !== revision) return
      persisted = text
      warn('')
      reconcile()
    } catch (error) {
      if (current === revision) warn('尚未保存，请先导出备份。' + error.message)
    } finally {
      if (current === revision) writing = false
    }
  }
  function refresh() {
    paint()
    persist()
  }
  function wake() {
    if (!ready) return
    const now = localDate()
    if (now !== today) {
      stopDrag()
      if (anchor === today) anchor = preview = now
      today = now
      paint()
      if (q('.sh-history-body', overlay)) renderHistory()
    }
    reconcile()
  }
  async function start() {
    try {
      const raw = bridge ? await native('load') : (lastBrowserValue = localStorage.getItem(key))
      if (raw) applyData(Shiri.decode(raw))
      ready = true
      persisted = serialize()
      paint()
      reconcile()
      window.shiriWake = wake
      window.shiriAction = (action) => {
        if (drag || !overlay.hidden) return
        if (action.startsWith('open:') && !find(action.split(':')[1])) return
        dispatch(action)
      }
      window.shiriPlan = (text) => {
        if (drag || !overlay.hidden) return false
        quickEntry(text)
        return true
      }
      if (bridge) await native('ready')
      setInterval(() => {
        if (localDate() !== today) wake()
      }, 30000)
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) wake()
      })
      window.addEventListener('storage', (e) => {
        if (!bridge && e.key === key && e.newValue !== lastBrowserValue) {
          if (overlay.hidden && serialize() === persisted && e.newValue) {
            try {
              stopDrag()
              applyData(Shiri.decode(e.newValue))
              lastBrowserValue = e.newValue
              persisted = serialize()
              paint()
              return
            } catch {}
          }
          warn('另一窗口改动了日历。请先导出本页的内容，再刷新。')
        }
      })
    } catch (error) {
      warn('读取失败，未覆盖原文件。' + error.message)
      board.innerHTML =
        '<div class="sh-recover"><h2>无法打开计划</h2>' +
        (bridge ? btn('folder', '查看本地备份', 'sh-action') : '') +
        btn('import', '从备份中恢复', 'sh-primary') +
        '</div>'
    }
  }

  const snapshot = () => ({ tasks: tasks.map((t) => ({ ...t })), anchor, view, preview, filter, folded })
  function notice(text, restoreTo = null) {
    clearTimeout(popTimer)
    undo = restoreTo
    toast.innerHTML = '<span>' + esc(text) + '</span>' + (undo ? btn('undo', '撤销') : '')
    toast.style.bottom = Math.min((q('.sh-foot')?.offsetHeight || 12) + 12, innerHeight / 3) + 'px'
    toast.hidden = false
    popTimer = setTimeout(() => {
      toast.hidden = true
      undo = null
    }, 4400)
  }
  function change(text, fn) {
    const before = snapshot()
    fn()
    close()
    refresh()
    notice(text, before)
  }
  let popupTarget = null
  function close() {
    overlay.hidden = true
    overlay.innerHTML = ''
    surface.style.minHeight = ''
    board.inert = false
    back = null
    archive = null
    if (popupTarget?.isConnected) popupTarget.focus({ preventScroll: true })
    popupTarget = null
  }
  function panel(title, content, form = false) {
    if (overlay.hidden) popupTarget = document.activeElement
    board.inert = true
    toast.hidden = true
    overlay.hidden = false
    const tag = form ? 'form' : 'section'
    overlay.innerHTML =
      '<' +
      tag +
      ' class="sh-panel" aria-labelledby="sh-paneltitle" role="dialog" aria-modal="true"><header><h2 id="sh-paneltitle">' +
      title +
      '</h2>' +
      ib('close', 'x', '关闭') +
      '</header>' +
      content +
      '</' +
      tag +
      '>'
    const box = q('.sh-panel')
    overlay.scrollTop = 0
    const primary = form ? q('input', box) : q('button', box)
    primary?.focus({ preventScroll: true })
  }
  function item(t) {
    const goal = t.kind === 'goal',
      wait = t.kind === 'wait'
    const desc = wait
      ? '下次跟进 ' + longDate(t.next)
      : goal
        ? '截止 ' + longDate(t.due)
        : md(t.date) + ' ' + terms[t.slot]
    return btn(
      'inspect:' + t.id,
      dot(t.p) +
        '<span><b>' +
        taskText(t) +
        '</b><small>' +
        desc +
        '</small></span>' +
        (wait || goal ? label(t) : '') +
        icon('right'),
      'sh-item',
    )
  }
  function showList(k) {
    const late = k === 'late'
    back = k
    const sections = (k === 'all' ? ['wait', 'goal'] : [k])
      .map((tag) => {
        const list = tag === 'late' ? overdue() : special(tag)
        const heading = tag === 'wait' ? '等待反馈' : tag === 'goal' ? '长期任务' : ''
        return (
          '<div class="sh-section">' +
          (k === 'all' ? '<h3>' + heading + '</h3>' : '') +
          (list.map(item).join('') || '<div class="sh-empty">暂无' + (heading || '未完成任务') + '</div>') +
          '</div>'
        )
      })
      .join('')
    const add =
      k === 'all'
        ? btn('new:wait', icon('plus') + '等待反馈', 'sh-action') +
          btn('new:goal', icon('plus') + '长期任务', 'sh-action')
        : btn('new:' + k, icon('plus') + (k === 'wait' ? '添加跟进' : '添加长期任务'), 'sh-primary')
    panel(
      { all: '全部提醒', wait: '等待反馈', goal: '长期任务', late: '此前未完成' }[k],
      sections +
        '<footer>' +
        (late ? btn('returnall', '全部放回待安排', 'sh-action') : '') +
        '<span class="sh-spacer"></span>' +
        (late ? btn('movetoday', '全部移到今天', 'sh-primary') : add) +
        '</footer>',
    )
  }
  const row = (key, value) => '<div><span>' + key + '</span><b>' + value + '</b></div>'
  const inputDate = (name, label, value, required = true) =>
    '<label>' +
    label +
    '<input name="' +
    name +
    '" type="date" min="1900-01-01" max="2100-12-31" value="' +
    esc(value) +
    '"' +
    (required ? ' required' : '') +
    '></label>'
  function inspect(t) {
    if (t.kind === 'task') {
      edit(t)
      return
    }
    const g = t.kind === 'goal'
    const backAction = back ? btn('list:' + back, icon('left') + '返回', 'sh-txt') : ''
    let info = '<div class="sh-light">'
    if (g) {
      info +=
        row('开始关注', longDate(t.focus)) +
        row('截止日期', longDate(t.due)) +
        row(
          '当前安排',
          t.done
            ? '已完成'
            : t.date
              ? longDate(t.date) + ' ' + terms[t.slot]
              : inQueue(t)
                ? '在待安排中'
                : '尚未排期',
        ) +
        '</div>'
      info +=
        '<p class="sh-note">' +
        (t.done
          ? '已完成这项长期任务。'
          : t.date
            ? '调整课表中的任务不会改变截止日期。'
            : inQueue(t)
              ? '已进入待安排，可以拖到课表上。'
              : '从 ' + md(t.focus) + ' 起显示在待安排中。也可以提前安排。') +
        '</p>'
    } else {
      info +=
        row('开始等待', longDate(t.since)) +
        row('已经等待', days(today, t.since) + ' 天') +
        row('下次跟进', longDate(t.next)) +
        (t.asked
          ? row('已询问', t.asked + ' 次' + (t.lastAsked ? '，最近一次在 ' + md(t.lastAsked) : ''))
          : '') +
        '</div>' +
        '<div class="sh-section"><h3>已询问，什么时候再提醒？</h3><div class="sh-pair">' +
        [1, 3, 7]
          .map((n) => btn('snooze:' + t.id + ':' + n, n === 1 ? '明天' : n + ' 天后', 'sh-softbtn'))
          .join('') +
        '</div></div>' +
        '<div class="sh-pair">' +
        inputDate('retry', '自定义跟进日期', shift(today, 3)) +
        '<div style="align-self:end">' +
        btn('retry:' + t.id, '更新提醒', 'sh-action') +
        '</div></div>'
    }
    const memo =
      '<div class="sh-memo"><h3>' +
      icon('memo') +
      '备注' +
      btn('memo:' + t.id, t.memo ? '修改备注' : '添加备注', 'sh-txt') +
      '</h3>' +
      (t.memo ? '<p>' + esc(t.memo) + '</p>' : '') +
      '</div>'
    panel(
      icon(g ? 'flag' : 'hour') + esc(t.name),
      '<div class="sh-summary">' +
        backAction +
        dot(t.p) +
        projects[t.p] +
        '<span class="sh-spacer"></span>' +
        label(t) +
        '</div>' +
        info +
        memo +
        '<footer>' +
        btn('edit:' + t.id, '编辑', 'sh-action') +
        '<span class="sh-spacer"></span>' +
        (g && !t.done && !t.date && !inQueue(t) ? btn('start:' + t.id, '现在安排', 'sh-action') : '') +
        btn('check:' + t.id, t.done ? '恢复任务' : g ? '标为完成' : '已收到结果', 'sh-primary') +
        '</footer>',
    )
  }
  let draft
  function edit(t = null, kind = 'task', date = '', s = 0) {
    draft = t
      ? { ...t }
      : {
          name: '',
          p: filter >= 0 ? filter : 0,
          kind,
          date,
          slot: s,
          time: '',
          next: shift(today, 3),
          due: shift(today, 30),
          focus: shift(today, 16),
          since: today,
          asked: 0,
        }
    formView()
  }
  const option = (k, value, label) =>
    '<option value="' + k + '"' + (k === value ? ' selected' : '') + '>' + label + '</option>'
  function formView() {
    const t = draft,
      wait = t.kind === 'wait',
      goal = t.kind === 'goal'
    const kind = { task: '普通任务', wait: '等待反馈', goal: '长期任务' }[t.kind]
    const title = t.id ? '编辑' + kind : '新建任务'
    let fields =
      '<input name="name" aria-label="任务名称" class="sh-fieldname" autocomplete="off" value="' +
      esc(t.name) +
      '" maxlength="68" placeholder="' +
      (wait ? '要跟进什么？' : goal ? '要在截止前完成什么？' : '任务名称') +
      '" required>'
    fields +=
      '<div class="sh-category-choice"><label>分类<select name="p">' +
      projects.map((n, i) => option(i, t.p, n)).join('') +
      '</select></label>' +
      btn('add-category:task', icon('plus') + '新建分类', 'sh-action') +
      '</div>'
    if (wait) {
      fields +=
        inputDate('next', '下次跟进日期', t.next) +
        '<div class="sh-options">' +
        [1, 3, 7]
          .map((n) => btn('preset:next:' + n, n === 1 ? '明天' : n + ' 天后', 'sh-softbtn'))
          .join('') +
        '</div>'
    } else {
      if (goal)
        fields +=
          '<div class="sh-pair">' +
          inputDate('due', '截止日期', t.due) +
          inputDate('focus', '开始关注', t.focus) +
          '</div><div class="sh-options">' +
          [7, 14, 30].map((n) => btn('preset:focus:' + n, '提前 ' + n + ' 天', 'sh-softbtn')).join('') +
          '</div>'
      fields +=
        '<div class="sh-pair">' +
        inputDate('date', goal ? '计划日期（选填）' : '计划日期（留空待安排）', t.date, false) +
        '<label>时段<select name="slot">' +
        terms.map((n, i) => option(i, t.slot, n)).join('') +
        '</select></label></div>' +
        '<div class="sh-pair"><label>具体时间（选填）<input type="time" name="time" value="' +
        esc(t.time) +
        '"></label>' +
        '<div style="align-self:end">' +
        btn('clear', goal ? '暂不排期' : '放回待安排', 'sh-action') +
        '</div></div>'
    }
    fields +=
      '<label>备注（选填）<textarea name="memo" rows="2" placeholder="写下要点、联系人或下一步安排">' +
      esc(t.memo) +
      '</textarea></label>'
    panel(
      title,
      (t.id
        ? ''
        : controls(
            ['普通任务', '等待反馈', '长期任务'],
            ['task', 'wait', 'goal'],
            t.kind,
            'type',
            'sh-type',
          )) +
        '<div class="sh-fields">' +
        fields +
        '</div><div class="sh-error" role="alert" hidden></div><footer>' +
        (t.id
          ? btn('del:' + t.id, '删除', 'sh-action danger')
          : btn('quick', icon('chat') + '快速排期', 'sh-txt')) +
        '<span class="sh-spacer"></span>' +
        btn('close', '取消', 'sh-action') +
        btn(
          'save',
          t.id ? '保存' : '创建任务',
          'sh-primary',
          '',
          'title="⌘ + Enter 或 Ctrl + Enter" aria-keyshortcuts="Meta+Enter Control+Enter"',
        ) +
        '</footer>',
      true,
    )
    const form = q('form', overlay)
    // Validate only on an explicit save, never while confirming IME candidates.
    form.noValidate = true
    const fieldsEl = form.elements
    if (!wait) {
      fieldsEl.time.oninput = () => {
        if (fieldsEl.time.value) fieldsEl.slot.value = periodOf(fieldsEl.time.value)
      }
      fieldsEl.slot.onchange = () => {
        if (fieldsEl.time.value && periodOf(fieldsEl.time.value) !== +fieldsEl.slot.value)
          fieldsEl.time.value = ''
      }
      if (goal)
        fieldsEl.due.onchange = () => {
          if (validDate(fieldsEl.due.value) && (!t.id || fieldsEl.focus.value > fieldsEl.due.value))
            fieldsEl.focus.value = shift(fieldsEl.due.value, -14)
        }
    }
  }
  function readForm() {
    const obj = Object.fromEntries(new FormData(q('form', overlay)))
    Object.assign(draft, obj)
    draft.p = +obj.p
    if (obj.slot !== undefined) draft.slot = +obj.slot
  }
  const showError = (msg) => {
    const error = q('.sh-error')
    error.hidden = false
    error.textContent = msg
  }
  function saveForm() {
    if (!q('form', overlay).reportValidity()) return
    readForm()
    const t = { ...draft },
      fresh = !t.id
    t.name = t.name.trim()
    t.memo = t.memo.trim()
    if (!t.name) {
      showError('请填写任务名称。')
      return
    }
    if (t.kind !== 'wait' && !t.date && t.time) {
      showError('填写具体时间时，请同时选择日期。')
      return
    }
    if (t.kind === 'goal' && t.focus > t.due) {
      showError('开始关注日期需要早于或等于截止日期。')
      return
    }
    if (
      t.kind === 'goal' &&
      t.date > t.due &&
      (fresh || find(t.id).date !== t.date || find(t.id).due !== t.due)
    ) {
      showError('计划日期已超过截止日期，请调整安排。')
      return
    }
    if (t.kind === 'wait') {
      if (t.next < today && (fresh || t.next !== find(t.id).next)) {
        showError('请选今天或以后的日期。')
        return
      }
      t.date = ''
      t.time = ''
    } else {
      delete t.next
      delete t.since
      delete t.asked
    }
    if (t.kind !== 'goal') {
      delete t.focus
      delete t.due
    }
    const dateChanged = fresh || t.date !== find(t.id).date
    if (fresh) t.id = tasks.reduce((id, v) => Math.max(id, v.id), 0) + 1
    if (!Shiri.validateTask(t, settings.projects)) {
      showError('请检查日期和时间。')
      return
    }
    change(
      !fresh
        ? '已保存修改'
        : t.kind === 'wait'
          ? '已设置跟进 · ' + when(t.next)
          : t.kind === 'goal'
            ? '已加入提醒 · ' + countdown(t)
            : t.date
              ? '已安排到 ' + md(t.date) + terms[t.slot]
              : '已放入待安排',
      () => {
        if (fresh) tasks.push(t)
        else Object.assign(find(t.id), t)
        if (!matches(t)) filter = -1
        if (t.date && dateChanged) preview = anchor = t.date
        if (inQueue(t)) folded = false
      },
    )
  }
  // An IME can finish composition before its Enter reaches the page. Plain
  // Enter must stay native even then. Ignore the form's implicit submit too.
  const composing = (e) => e.isComposing || e.keyCode === 229
  overlay.addEventListener('submit', (e) => e.preventDefault())
  overlay.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.defaultPrevented || e.repeat || composing(e)) return
    if (e.target.id === 'sh-category-name') {
      e.preventDefault()
      createCategory()
      return
    }
    if (
      (e.target.name === 'name' || e.target.name === 'memo') &&
      (e.metaKey || e.ctrlKey) &&
      !e.altKey &&
      !e.shiftKey
    ) {
      e.preventDefault()
      saveForm()
    }
  })
  function snooze(t, d, asked) {
    if (!validDate(d) || d < today) {
      q('input', overlay).focus()
      return
    }
    change('下次跟进 · ' + longDate(d), () => {
      t.next = d
      if (asked) {
        t.asked++
        t.lastAsked = today
      }
    })
  }
  let incoming = null,
    entries = []
  function categoryPanel(fromTask) {
    if (fromTask) readForm()
    panel(
      '新建分类',
      '<label>分类名称<div class="sh-new-name">' +
        dot(projects.length) +
        '<input id="sh-category-name" maxlength="' +
        Shiri.projectNameLimit +
        '" autocomplete="off" placeholder="例如，论文写作" ' +
        (fromTask ? 'data-task' : '') +
        '></div></label>' +
        '<div class="sh-error" role="alert" hidden></div><footer><span class="sh-spacer"></span>' +
        btn('close', '取消', 'sh-action') +
        btn('create-category', fromTask ? '添加并选用' : '添加分类', 'sh-primary') +
        '</footer>',
    )
    q('#sh-category-name').focus()
  }
  function dismiss() {
    if (q('#sh-category-name[data-task]', overlay)) formView()
    else close()
  }
  function createCategory() {
    const field = q('#sh-category-name')
    const name = field.value.trim()
    const names = [...settings.projects, name]
    if (!Shiri.validProjects(names)) {
      showError(!name ? '请输入分类名称。' : '这个分类已存在，请换个名称。')
      field.focus()
      return
    }
    // Append only. Old task indices must stay valid in all views and backups.
    settings.projects = names
    projects = names.map(esc)
    const p = names.length - 1
    if (field.hasAttribute('data-task')) {
      draft.p = p
      refresh()
      formView()
      q('select[name=p]').focus()
    } else {
      close()
      refresh()
      notice('已添加分类「' + name + '」')
    }
    const grid = q('.sh-tag-grid')
    if (grid) grid.scrollTop = grid.scrollHeight
  }
  const nameInput = (name, i) =>
    '<label>' +
    dot(i) +
    '<input aria-label="分类 ' +
    (i + 1) +
    '" name="category" maxlength="' +
    Shiri.projectNameLimit +
    '" placeholder="分类名称" value="' +
    esc(name) +
    '"></label>'
  function appendName() {
    const container = q('.sh-names')
    const count = container.children.length
    container.insertAdjacentHTML('beforeend', nameInput('', count))
    container.lastElementChild.querySelector('input').focus()
  }
  function optionsPanel() {
    const inputs = settings.projects.map(nameInput).join('')
    const switcher = bridge
      ? '<div class="sh-section"><div class="sh-setting"><label><input type="checkbox" id="alerts" ' +
        (settings.notifications ? 'checked' : '') +
        '>Mac 系统通知</label><input type="time" value="' +
        settings.alarm +
        '" id="alarm" aria-label="跟进和截止提醒时间"></div>' +
        '<p class="sh-note">跟进日、开始关注日、截止前一天和截止日按所选时间提醒。有具体时刻的安排在该时刻提醒。</p></div>'
      : '<p class="sh-note">网页版保存在当前浏览器。系统通知与每日备份可在 Mac 应用中使用。</p>'
    panel(
      '设置与备份',
      '<div class="sh-section"><div class="sh-category-head"><h3>分类名称</h3>' +
        btn('append-name', icon('plus') + '添加分类', 'sh-txt') +
        '</div><div class="sh-names">' +
        inputs +
        '</div></div>' +
        switcher +
        '<div class="sh-section"><h3>本地数据</h3><div class="sh-options">' +
        btn('export', '导出备份', 'sh-action') +
        btn('import', '恢复备份', 'sh-action') +
        (bridge ? btn('folder', '打开数据文件夹', 'sh-action') : '') +
        '</div>' +
        '<p class="sh-note">共 ' +
        tasks.length +
        ' 项任务。备份包含任务与备注，请妥善保管。</p></div>' +
        '<div class="sh-error" role="alert" hidden></div><footer>' +
        btn('history', '已完成任务', 'sh-txt') +
        '<span class="sh-spacer"></span>' +
        btn('close', '取消', 'sh-action') +
        btn('preferences', '保存设置', 'sh-primary') +
        '</footer>',
    )
  }
  async function setOptions() {
    const names = [...overlay.querySelectorAll('[name=category]')]
      .map((f) => f.value.trim())
      .filter((name, i) => i < projects.length || name)
    if (!Shiri.validProjects(names)) {
      showError('分类名称不能为空或重复。')
      return
    }
    let active = false
    const alarm = q('#alarm')?.value || settings.alarm
    if (bridge && q('#alerts').checked) {
      try {
        active = await native('permission')
      } catch (error) {
        showError(error.message)
        return
      }
      if (!active) {
        showError('没有获得通知权限。可在系统设置中允许，或取消勾选后保存。')
        return
      }
    }
    settings = { projects: names, notifications: active, alarm, view }
    projects = names.map(esc)
    close()
    refresh()
    notice('已更新设置')
  }
  let archive = null
  const completedOn = (t) =>
    Shiri.validDate(t.finished) ? year(t.finished) + '年' + longDate(t.finished) : '日期未记录'
  function historyPanel(restoreId) {
    if (!restoreId) archive = { category: filter, query: '', month: '', page: 0 }
    panel(
      '已完成任务',
      '<div class="sh-history-filters"><div class="sh-history-find">' +
        icon('search') +
        '<input type="search" aria-label="搜索全部完成记录" placeholder="搜索所有月份的任务名或备注" value="' +
        esc(archive.query) +
        '"></div><select aria-label="筛选完成记录分类">' +
        option(-1, archive.category, '全部分类') +
        projects.map((n, i) => option(i, archive.category, n)).join('') +
        '</select></div><div class="sh-history-body"></div>',
    )
    const search = q('.sh-history-find input')
    search.oninput = () => {
      archive.query = search.value
      archive.page = 0
      renderHistory()
    }
    const category = q('.sh-history-filters select')
    category.onchange = () => {
      archive.category = +category.value
      archive.day = undefined
      archive.page = 0
      renderHistory()
    }
    renderHistory()
    if (restoreId) {
      q('.sh-history-list').scrollTop = archive.scroll
      q('[data-act="archive:' + restoreId + '"]', overlay)?.focus({ preventScroll: true })
    }
  }

  function historyRow(t, withDate) {
    const kind = { task: '普通任务', goal: '长期任务', wait: '等待反馈' }[t.kind]
    return btn(
      'archive:' + t.id,
      dot(t.p) +
        '<span><b>' +
        taskText(t) +
        '</b><small>' +
        projects[t.p] +
        ' · ' +
        (withDate ? completedOn(t) : kind) +
        '</small></span>' +
        icon('right'),
      'sh-item',
    )
  }

  function renderHistory(focusAction) {
    const result = Shiri.completionHistory(tasks, today, archive)
    const { months, selected, groups, expanded, count, pages, page, items } = result
    const searching = !!archive.query.trim()
    const monthly = !!archive.month
    archive.page = page
    if (!searching) archive.day = expanded
    if (monthly && !searching && selected) archive.month = selected
    const tabs = controls(
      ['近 7 天', '按月归档'],
      ['recent', 'months'],
      monthly ? 'months' : 'recent',
      'period',
      'sh-type',
    )
    const monthPicker =
      '<select aria-label="归档月份">' +
      months
        .map((m) => option(m, selected, m === 'undated' ? '日期未记录' : year(m) + '年' + month(m) + '月'))
        .join('') +
      '</select>'
    const bar = searching
      ? '<strong>全部月份</strong>' + btn('clear-search', '清除搜索', 'sh-txt')
      : tabs + (monthly && months.length ? monthPicker : '')
    const pager =
      pages > 1
        ? '<div class="sh-history-pages">' +
          btn('history-page:-1', icon('left') + '上一页', 'sh-action', '', page ? '' : 'disabled') +
          '<span>' +
          (page + 1) +
          ' / ' +
          pages +
          '</span>' +
          btn(
            'history-page:1',
            '下一页' + icon('right'),
            'sh-action',
            '',
            page + 1 < pages ? '' : 'disabled',
          ) +
          '</div>'
        : ''
    const rows = items.map((t) => historyRow(t, searching)).join('') + pager
    const yesterday = shift(today, -1)
    const days = groups
      .map(({ date, count }) => {
        const open = date === expanded
        const title =
          date === 'undated'
            ? '日期未记录'
            : (date === today ? '今天 · ' : date === yesterday ? '昨天 · ' : '') + longDate(date)
        return (
          btn(
            'history-day:' + date,
            icon('right') + title + '<span class="sh-spacer"></span>' + badge(count + ' 项'),
            'sh-history-day',
            '',
            'aria-expanded="' + open + '"',
          ) + (open ? '<div class="sh-history-items">' + rows + '</div>' : '')
        )
      })
      .join('')
    const empty = searching ? '没有匹配的完成记录' : monthly ? '暂无归档记录' : '近 7 天没有完成记录'
    const body = q('.sh-history-body')
    body.innerHTML =
      '<div class="sh-history-bar">' +
      bar +
      '<span role="status">共 ' +
      count +
      ' 项</span></div>' +
      '<div class="sh-history-list">' +
      (count ? (searching ? rows : days) : '<div class="sh-empty">' + empty + '</div>') +
      '</div>'
    const picker = q('select', body)
    if (picker)
      picker.onchange = () => {
        setHistoryPeriod(picker.value)
        q('.sh-history-bar select')?.focus()
      }
    if (focusAction === 'results') {
      q('.sh-history-list .sh-item')?.focus()
    } else if (focusAction) {
      const target = q('[data-act="' + focusAction + '"]', body)
      if (target) {
        target.focus({ preventScroll: true })
        if (focusAction.startsWith('history-day:')) q('.sh-history-list').scrollTop = target.offsetTop
      }
    }
  }
  function setHistoryPeriod(month) {
    archive.month = month
    archive.day = undefined
    archive.page = 0
    renderHistory(month ? 'period:months' : 'period:recent')
  }
  function archiveItem(t) {
    archive.scroll = q('.sh-history-list').scrollTop
    panel(
      esc(t.name),
      '<div class="sh-light">' +
        row('分类', projects[t.p]) +
        row('完成日期', completedOn(t)) +
        '</div>' +
        (t.memo ? '<div class="sh-memo"><h3>备注</h3><p>' + esc(t.memo) + '</p></div>' : '') +
        '<footer>' +
        btn('history:' + t.id, '返回', 'sh-action') +
        btn('edit:' + t.id, '编辑', 'sh-action') +
        '<span class="sh-spacer"></span>' +
        btn('check:' + t.id, '恢复任务', 'sh-primary') +
        '</footer>',
    )
  }
  async function exportBackup() {
    const text = JSON.stringify(JSON.parse(serialize()), null, 2)
    try {
      if (bridge) {
        if (!(await native('export', { text }))) return
      } else {
        const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
        const a = document.createElement('a')
        a.href = url
        a.download = '拾日备份-' + today + '.json'
        a.click()
        setTimeout(() => URL.revokeObjectURL(url), 60000)
      }
      notice('已导出备份')
    } catch (error) {
      warn('无法导出。' + error.message)
    }
  }
  function previewBackup(raw) {
    if (!raw) return
    try {
      incoming = Shiri.decode(raw)
      panel(
        '恢复备份',
        '<p>备份有 ' +
          incoming.tasks.length +
          ' 项任务，将替换当前的 ' +
          tasks.length +
          ' 项任务和分类。系统通知开关保留本机设置。</p>' +
          '<p class="sh-note">' +
          (bridge ? '恢复前会自动保存当前数据的副本。' : '建议先导出当前数据。') +
          '</p>' +
          '<footer>' +
          btn('close', '取消', 'sh-action') +
          '<span class="sh-spacer"></span>' +
          btn('restore', '确认恢复', 'sh-primary') +
          '</footer>',
      )
    } catch (error) {
      notice('未导入，请检查备份格式。')
    }
  }
  async function importBackup() {
    try {
      if (bridge) previewBackup(await native('import'))
      else {
        const file = document.createElement('input')
        file.type = 'file'
        file.accept = '.json,application/json'
        file.onchange = async () => {
          if (file.files[0]) previewBackup(await file.files[0].text())
        }
        file.click()
      }
    } catch (error) {
      warn('无法读取备份。' + error.message)
    }
  }
  async function restoreBackup() {
    if (!incoming) return
    toast.hidden = true
    undo = null
    const before = serialize()
    const oldReady = ready
    incoming.settings.notifications = settings.notifications
    applyData(incoming)
    ready = true
    close()
    paint()
    await persist(true)
    if (persisted !== serialize()) {
      applyData(Shiri.decode(before))
      ready = oldReady
      paint()
      return
    }
    incoming = null
    if (!oldReady) {
      location.reload()
      return
    }
    notice('已从备份恢复')
  }
  function quickEntry(text = '') {
    const prompt = '明天下午 14:30 讨论提纲\n跟进 三天后 确认报价 | 询问交付日期\n截止 30天后 提交报告'
    panel(
      icon('chat') + '快速排期',
      '<p class="sh-note">每行一件事，可粘贴对话中整理好的安排。用竖线分隔备注。</p>' +
        '<textarea id="sh-lines" aria-label="批量输入" placeholder="' +
        esc(prompt) +
        '">' +
        esc(text) +
        '</textarea>' +
        '<p class="sh-note">支持今天、明天、下周一、数字天数和 YYYY-MM-DD。跟进及截止任务请写日期，不加具体时间。</p>' +
        '<div id="sh-review"></div><footer>' +
        btn('close', '取消', 'sh-action') +
        '<span class="sh-spacer"></span>' +
        btn('accept', '添加选中任务', 'sh-primary') +
        '</footer>',
    )
    const field = q('#sh-lines')
    function previewLines() {
      entries = field.value
        .split(/[\n；;]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((line) => ({ line, t: Shiri.parseLine(line, today, filter < 0 ? 0 : filter) }))
      q('#sh-review').innerHTML = entries
        .map(({ line, t }, i) => {
          if (!t) return '<p class="sh-error">请检查「' + esc(line) + '」</p>'
          const dupe = tasks.some(
            (x) =>
              !x.done &&
              x.kind === t.kind &&
              x.name === t.name &&
              (x.date || '') === (t.date || '') &&
              x.next === t.next &&
              x.due === t.due,
          )
          const desc =
            t.kind === 'wait'
              ? '跟进 · ' + longDate(t.next)
              : t.kind === 'goal'
                ? '截止 · ' + longDate(t.due)
                : t.date
                  ? longDate(t.date) + ' ' + terms[t.slot] + ' ' + t.time
                  : '待安排'
          return (
            '<label class="sh-proposal"><input type="checkbox" value="' +
            i +
            '" ' +
            (dupe ? '' : 'checked') +
            '><span><b>' +
            taskText(t) +
            '</b><small>' +
            desc +
            (dupe ? ' · 已有相似任务' : '') +
            '</small></span></label>'
          )
        })
        .join('')
      toggle()
    }
    function toggle() {
      q('[data-act=accept]').disabled = !q('#sh-review input:checked')
    }
    field.oninput = previewLines
    q('#sh-review').onchange = toggle
    previewLines()
    field.focus()
  }
  function acceptEntries() {
    const selected = [...overlay.querySelectorAll('#sh-review input:checked')].map(
      (f) => entries[+f.value].t,
    )
    if (!selected.length) return
    let last = tasks.reduce((id, t) => Math.max(id, t.id), 0)
    const added = selected.map((t) => ({ ...t, id: ++last }))
    if (!added.every((t) => Shiri.validateTask(t, settings.projects))) {
      notice('请检查日期和时间')
      return
    }
    change('已添加 ' + added.length + ' 项安排', () => {
      tasks.push(...added)
      folded = false
      const first = added.find((t) => t.date)
      if (first) anchor = preview = first.date
    })
  }

  function dispatch(action) {
    const [op, id, date, n] = action.split(':'),
      t = find(id)
    switch (op) {
      case 'view':
        settings.view = view = id
        preview = anchor
        break
      case 'goto':
        anchor = preview = id
        if (view === 'month') view = 'week'
        break
      case 'day':
        view = 'day'
        anchor = preview = id
        break
      case 'nav':
        anchor = preview =
          view === 'month' ? shiftMonth(anchor, +id) : shift(anchor, (view === 'week' ? 7 : 1) * Number(id))
        break
      case 'mini':
        preview = shiftMonth(preview, +id)
        break
      case 'today':
        anchor = preview = today
        break
      case 'filter':
        filter = filter === +id ? -1 : +id
        break
      case 'fold':
        folded = !folded
        break
      case 'open':
        back = null
        inspect(t)
        return
      case 'inspect':
        inspect(t)
        return
      case 'list':
        showList(id)
        return
      case 'close':
        dismiss()
        return
      case 'add-category':
        categoryPanel(id === 'task')
        return
      case 'create-category':
        createCategory()
        return
      case 'append-name':
        appendName()
        return
      case 'settings':
        optionsPanel()
        return
      case 'preferences':
        setOptions()
        return
      case 'folder':
        native('folder').catch((e) => warn(e.message))
        return
      case 'import':
        importBackup()
        return
      case 'export':
        exportBackup()
        return
      case 'restore':
        restoreBackup()
        return
      case 'history':
        historyPanel(id)
        return
      case 'period':
        setHistoryPeriod(id === 'months' ? 'latest' : '')
        return
      case 'history-day':
        archive.day = archive.day === id ? '' : id
        archive.page = 0
        renderHistory(action)
        return
      case 'history-page':
        archive.page += +id
        renderHistory(archive.query.trim() ? 'results' : 'history-day:' + archive.day)
        return
      case 'clear-search': {
        const search = q('.sh-history-find input')
        search.value = ''
        search.oninput()
        search.focus()
        return
      }
      case 'archive':
        archiveItem(t)
        return
      case 'quick':
        readForm()
        quickEntry(
          draft.name + (draft.memo ? ' | ' + draft.memo.replaceAll(String.fromCharCode(10), ' ') : ''),
        )
        return

      case 'accept':
        acceptEntries()
        return
      case 'save':
        saveForm()
        return
      case 'new':
        edit(null, id, date || '', Number(n) || 0)
        return
      case 'edit':
        edit(t)
        return
      case 'memo':
        edit(t)
        q('textarea', overlay).focus()
        return
      case 'type':
        readForm()
        draft.kind = id
        formView()
        return
      case 'clear': {
        const f = q('form', overlay).elements
        f.date.value = ''
        f.time.value = ''
        return
      }
      case 'preset': {
        const f = q('form', overlay).elements
        if (id === 'next') f.next.value = shift(today, +date)
        else if (validDate(f.due.value)) f.focus.value = shift(f.due.value, -Number(date))
        return
      }
      case 'del':
        change('已删除任务', () => {
          tasks = tasks.filter((v) => v !== t)
        })
        return
      case 'check':
        change(
          t.done ? '已恢复任务' : t.kind === 'wait' ? '已收到结果，结束跟进' : '已完成 · ' + t.name,
          () => {
            t.done = !t.done
            t.finished = t.done ? today : ''
          },
        )
        return
      case 'snooze':
        snooze(t, shift(today, +date), true)
        return
      case 'retry': {
        const f = q('input[name="retry"]', overlay)
        f.min = today
        if (f.reportValidity()) snooze(t, f.value, false)
        return
      }
      case 'start':
        change('已提前放入待安排，截止日期保持不变', () => {
          t.focus = today
          folded = false
        })
        return
      case 'returnall':
        change('已放回待安排', () => {
          overdue().forEach((v) => {
            v.date = ''
            v.time = ''
            if (v.kind === 'goal' && v.focus > today) v.focus = today
          })
          folded = false
        })
        return
      case 'movetoday':
        change('已将未完成任务移到今天', () => {
          overdue().forEach((v) => {
            v.date = today
          })
          anchor = preview = today
        })
        return
      case 'undo':
        if (undo) {
          ;({ tasks, anchor, preview, view, filter, folded } = undo)
          settings.view = view
          undo = null
          toast.hidden = true
        }
        break
      default:
        return
    }
    refresh()
  }
  root.addEventListener('click', (e) => {
    if (blockClick) {
      e.preventDefault()
      return
    }
    if (e.target === overlay) {
      dismiss()
      return
    }
    const b = e.target.closest('[data-act]')
    if (b) dispatch(b.dataset.act)
    else if (!e.target.closest('[data-move]')) {
      const cell = e.target.closest('.sh-slot,.sh-monthcell')
      if (cell) edit(null, 'task', cell.dataset.target, Number(cell.dataset.slot) || 0)
    }
  })
  function drop(t, target) {
    const d = target.dataset.target
    if (d === 'pool') {
      if (!t.date) return
      change('已放回待安排', () => {
        t.date = ''
        t.time = ''
        t.done = false
        t.finished = ''
        if (t.kind === 'goal' && t.focus > today) t.focus = today
      })
      return true
    }
    if (!validDate(d)) return
    const s = Number(target.dataset.slot ?? t.slot ?? 0)
    if (t.date === d && t.slot === s) return
    if (t.kind === 'goal' && d > t.due) {
      notice('这一天已过截止日期 ' + md(t.due) + '，请另选日期')
      return
    }
    const clearTime = !!t.time && periodOf(t.time) !== s
    const reopen = t.done && d > today
    change(
      '已移到 ' +
        md(d) +
        terms[s] +
        (clearTime ? '，已移除原时间 ' + t.time : '') +
        (reopen ? '，已恢复为待办' : ''),
      () => {
        t.date = d
        t.slot = s
        if (reopen) {
          t.done = false
          t.finished = ''
        }
        if (clearTime) t.time = ''
        if (target.classList.contains('sh-date') || (view === 'week' && mon(d) !== mon(anchor)))
          anchor = preview = d
      },
    )
    return true
  }
  // The board owns pointer capture. Only its children are replaced on a
  // week turn, so the floating card and the drag stay alive across paints.
  const turnDelay = 450
  function weekEdge(x, y) {
    if (view !== 'week') return 0
    let rect = q('.sh-table', board).getBoundingClientRect()
    if (!rect.width) rect = q('.sh-miniweek', board).getBoundingClientRect()
    if (!rect.width || y < rect.top || y > rect.bottom || y < 0 || y >= innerHeight) return 0
    const width = Math.min(36, rect.width * 0.05)
    if (x >= rect.right - width && x <= rect.right + 32) return 1
    if (x >= rect.left && x <= rect.left + width) return -1
    return 0
  }
  function setDropTarget(d, target) {
    if (target === d.target) return
    d.target?.classList.remove('sh-drop')
    target?.classList.add('sh-drop')
    d.target = target
  }
  function clearEdge(d) {
    clearTimeout(d.timer)
    d.hint?.remove()
    d.hint = null
    d.edge = 0
    d.locked = false
  }
  function trackEdge(d, x, y) {
    const edge = weekEdge(x, y)
    d.lastX = x
    d.lastY = y
    if (edge === d.edge) return
    clearEdge(d)
    if (!edge) return
    const next = shift(anchor, 7 * edge)
    if (!validDate(next)) return
    d.edge = edge
    const hint = document.createElement('div')
    d.hint = hint
    hint.className = 'sh-turn'
    hint.setAttribute('role', 'status')
    hint.style.setProperty('--delay', turnDelay + 'ms')
    hint.style.top = Math.max(12, y - 80) + 'px'
    if (edge > 0) hint.style.right = '12px'
    else hint.style.left = q('.sh-main', board).getBoundingClientRect().left + 12 + 'px'
    hint.textContent = edge > 0 ? '下一周  →' : '←  上一周'
    surface.append(hint)
    d.timer = setTimeout(() => {
      if (drag !== d || d.hint !== hint) return
      if (weekEdge(d.lastX, d.lastY) !== edge) return clearEdge(d)
      // One turn per entry. Do not drop onto the new Sunday by accident.
      d.locked = true
      setDropTarget(d, null)
      anchor = preview = next
      paint()
      for (const card of board.querySelectorAll('[data-move="' + d.id + '"]')) {
        card.classList.add('sh-source')
      }
      hint.classList.add('turned')
      hint.textContent = q('.sh-toolbar h1', board).textContent + ' · 拖入格子松开'
    }, turnDelay)
  }
  function targetAt(d, x, y) {
    if (d.locked && weekEdge(x, y) === d.edge) return null
    const target = document.elementFromPoint(x, y)?.closest('[data-target]')
    return target && board.contains(target) ? target : null
  }
  function stopDrag(release) {
    if (!drag) return
    const d = drag
    drag = null
    if (!d.ghost) return
    const target = release && targetAt(d, release.clientX, release.clientY)
    clearEdge(d)
    blockClick = true
    setTimeout(() => {
      blockClick = false
    }, 0)
    d.source.classList.remove('sh-source')
    d.ghost.remove()
    setDropTarget(d, null)
    // Undo must capture the starting week. A preview alone never saves.
    anchor = d.anchor
    preview = d.preview
    const task = find(d.id)
    if (target && task && drop(task, target)) return
    if (!d.source.isConnected) paint()
  }
  board.addEventListener('pointerdown', (e) => {
    const source = e.target.closest('[data-move]')
    if (drag || !source || !e.isPrimary || e.button !== 0 || e.target.closest('.sh-check')) return
    drag = {
      source,
      id: source.dataset.move,
      pointer: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      anchor,
      preview,
      edge: 0,
    }
  })
  root.addEventListener('pointermove', (e) => {
    if (!drag || drag.pointer !== e.pointerId) return
    const d = drag
    if (!d.ghost) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return
      board.setPointerCapture(e.pointerId)
      d.ghost = d.source.cloneNode(true)
      d.ghost.classList.add('sh-copy')
      d.ghost.setAttribute('aria-hidden', 'true')
      d.ghost.removeAttribute('data-move')
      const box = d.source.getBoundingClientRect()
      d.ghost.style.width = Math.min(205, box.width) + 'px'
      d.dx = Math.min(100, d.x - box.left)
      d.dy = Math.min(30, d.y - box.top)
      d.source.classList.add('sh-source')
      surface.append(d.ghost)
    }
    e.preventDefault()
    const x = e.clientX,
      y = e.clientY
    d.ghost.style.left = Math.max(0, Math.min(x - d.dx, innerWidth - d.ghost.offsetWidth)) + 'px'
    d.ghost.style.top = y - d.dy + 'px'
    trackEdge(d, x, y)
    setDropTarget(d, targetAt(d, x, y))
  })
  window.addEventListener(
    'pointerup',
    (e) => {
      if (e.pointerId === drag?.pointer) stopDrag(e)
    },
    true,
  )
  window.addEventListener('pointercancel', (e) => {
    if (e.pointerId === drag?.pointer) stopDrag()
  })
  board.addEventListener('lostpointercapture', (e) => {
    if (e.target === board && e.pointerId === drag?.pointer) stopDrag()
  })
  window.addEventListener('blur', () => stopDrag())
  // Replacing the source card can move keyboard focus outside the board.
  window.addEventListener(
    'keydown',
    (e) => {
      if (drag && e.key === 'Escape' && !composing(e)) {
        e.preventDefault()
        stopDrag()
      }
    },
    true,
  )
  root.addEventListener('keydown', (e) => {
    if (composing(e)) return
    if (e.key === 'Escape') {
      e.preventDefault()
      dismiss()
    }
    if (e.key === 'Tab' && !overlay.hidden) {
      const fields = [...overlay.querySelectorAll('button:not(:disabled),input,select,textarea')],
        a = fields[0],
        b = fields.at(-1)
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault()
        b.focus()
      }
      if (!e.shiftKey && document.activeElement === b) {
        e.preventDefault()
        a.focus()
      }
    }
  })
  start()
})()
