/**
 * Campus Companion — Student Life Hub
 * Browser-only SPA with localStorage persistence
 */

const STORAGE_KEY = 'campusCompanion';

const SUBJECT_COLORS = {
  'CS 101': '#0d9488',
  'Psych 201': '#7c3aed',
  'Calc II': '#2563eb',
  'English Lit': '#e11d48',
  'Bio Lab': '#16a34a',
};

const DAY_NAMES = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const DAY_FULL = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

let state = {
  assignments: [],
  classes: [],
  studySessions: [],
  resources: [],
  groupTasks: [],
};

let activeResourceFilter = 'all';
let activeSection = 'dashboard';

// ── Utilities ──────────────────────────────────────────────

function generateId() {
  return crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2);
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(dateStr, days) {
  const d = new Date(dateStr + 'T12:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function getWeekRange() {
  const today = todayISO();
  const end = addDays(today, 6);
  return { start: today, end };
}

function isInWeek(dateStr) {
  const { start, end } = getWeekRange();
  return dateStr >= start && dateStr <= end;
}

function isOverdue(dateStr) {
  return dateStr < todayISO();
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function formatTime(timeStr) {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':');
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 || 12;
  return `${h12}:${m} ${ampm}`;
}

function getTodayDayIndex() {
  const day = new Date().getDay();
  return day >= 1 && day <= 5 ? day : -1;
}

function getSubjectColor(subject) {
  return SUBJECT_COLORS[subject] || '#5c6b82';
}

function getInitials(name) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ── Storage ────────────────────────────────────────────────

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      state = JSON.parse(raw);
      return;
    } catch {
      /* fall through to seed */
    }
  }
  state = getSeedData();
  saveState();
}

function getRelativeDate(daysFromToday) {
  return addDays(todayISO(), daysFromToday);
}

function getSeedData() {
  const wed = getRelativeDate(getDaysUntilWeekday(3));
  const fri = getRelativeDate(getDaysUntilWeekday(5));
  const thu = getRelativeDate(getDaysUntilWeekday(4));
  const tue = getRelativeDate(getDaysUntilWeekday(2));

  return {
    assignments: [
      {
        id: generateId(),
        title: 'Problem Set 3',
        subject: 'CS 101',
        dueDate: wed,
        priority: 'high',
        notes: 'Focus on recursion problems',
        done: false,
        createdAt: todayISO(),
      },
      {
        id: generateId(),
        title: 'Essay draft',
        subject: 'English Lit',
        dueDate: fri,
        priority: 'medium',
        notes: '750 words on Woolf',
        done: false,
        createdAt: todayISO(),
      },
      {
        id: generateId(),
        title: 'Lab report',
        subject: 'Bio Lab',
        dueDate: getRelativeDate(-2),
        priority: 'low',
        notes: '',
        done: true,
        createdAt: todayISO(),
      },
    ],
    classes: [
      { id: generateId(), subject: 'CS 101', day: 1, startTime: '10:00', endTime: '11:30', location: 'Room 204', color: SUBJECT_COLORS['CS 101'] },
      { id: generateId(), subject: 'CS 101', day: 3, startTime: '10:00', endTime: '11:30', location: 'Room 204', color: SUBJECT_COLORS['CS 101'] },
      { id: generateId(), subject: 'Psych 201', day: 2, startTime: '14:00', endTime: '15:30', location: 'Lecture Hall B', color: SUBJECT_COLORS['Psych 201'] },
      { id: generateId(), subject: 'Psych 201', day: 4, startTime: '14:00', endTime: '15:30', location: 'Lecture Hall B', color: SUBJECT_COLORS['Psych 201'] },
      { id: generateId(), subject: 'Calc II', day: 1, startTime: '09:00', endTime: '10:00', location: 'Math Building 101', color: SUBJECT_COLORS['Calc II'] },
      { id: generateId(), subject: 'Calc II', day: 3, startTime: '09:00', endTime: '10:00', location: 'Math Building 101', color: SUBJECT_COLORS['Calc II'] },
      { id: generateId(), subject: 'Calc II', day: 5, startTime: '09:00', endTime: '10:00', location: 'Math Building 101', color: SUBJECT_COLORS['Calc II'] },
    ],
    studySessions: [
      {
        id: generateId(),
        subject: 'Psych 201',
        date: tue,
        duration: 90,
        location: 'Main Library',
        goal: 'Review for Psych midterm',
        done: false,
      },
    ],
    resources: [
      {
        id: generateId(),
        title: 'Khan Academy Calc playlist',
        url: 'https://www.khanacademy.org/math/calculus-2',
        note: '',
        tags: ['Calc II', 'campus'],
        sharedBy: 'Jordan',
        createdAt: todayISO(),
      },
      {
        id: generateId(),
        title: 'Campus meal plan PDF',
        url: '',
        note: 'Ask at Student Union desk — renew by Friday',
        tags: ['campus'],
        sharedBy: 'Sam',
        createdAt: todayISO(),
      },
      {
        id: generateId(),
        title: 'Past exam archive',
        url: 'https://example.edu/exams/cs101',
        note: '',
        tags: ['CS 101'],
        sharedBy: 'Alex',
        createdAt: todayISO(),
      },
      {
        id: generateId(),
        title: 'Library quiet floor map',
        url: '',
        note: 'Quiet floor is level 3, east wing — best after 7pm',
        tags: ['campus'],
        sharedBy: 'Morgan',
        createdAt: todayISO(),
      },
      {
        id: generateId(),
        title: 'Debate club Slack invite',
        url: 'https://example.edu/debate-slack',
        note: '',
        tags: ['Debate Prep', 'club'],
        sharedBy: 'Riley',
        createdAt: todayISO(),
      },
    ],
    groupTasks: [
      {
        id: generateId(),
        title: 'Split slides for presentation',
        group: 'CS Project Team',
        assignee: 'Alex',
        dueDate: thu,
        done: false,
      },
      {
        id: generateId(),
        title: 'Book study room for finals',
        group: 'Dorm 4B Study Crew',
        assignee: 'Sam',
        dueDate: fri,
        done: false,
      },
    ],
  };
}

function getDaysUntilWeekday(targetDay) {
  const today = new Date().getDay();
  if (today === 0) return targetDay === 1 ? 1 : targetDay;
  if (today === 6) return targetDay + 1;
  let diff = targetDay - today;
  if (diff < 0) diff += 7;
  return diff;
}

// ── Navigation ─────────────────────────────────────────────

function showSection(sectionId) {
  activeSection = sectionId;
  document.querySelectorAll('.section').forEach((s) => s.classList.remove('active'));
  document.getElementById(sectionId)?.classList.add('active');

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    const match = btn.dataset.section === sectionId;
    btn.classList.toggle('active', match);
    if (match) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });

  renderAll();
}

// ── Render: Dashboard ──────────────────────────────────────

function renderDashboard() {
  const { start, end } = getWeekRange();
  document.getElementById('week-range-label').textContent =
    `${formatDate(start)} — ${formatDate(end)}`;

  renderTodayClasses();
  renderDashboardUpcoming();
  renderDashboardStudy();
  renderDashboardGroup();
}

function renderTodayClasses() {
  const container = document.getElementById('dashboard-today-classes');
  const todayIdx = getTodayDayIndex();
  if (todayIdx === -1) {
    container.innerHTML = '<p class="empty-state">It\'s the weekend — no classes today!</p>';
    return;
  }
  const todayClasses = state.classes
    .filter((c) => c.day === todayIdx)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  if (todayClasses.length === 0) {
    container.innerHTML = '<p class="empty-state">No classes today — free block!</p>';
    return;
  }

  container.innerHTML = todayClasses
    .map(
      (c) => `
      <div class="dashboard-item">
        <span class="dashboard-item-type type-class">Class</span>
        <span><strong>${escapeHtml(c.subject)}</strong> · ${formatTime(c.startTime)}–${formatTime(c.endTime)}${c.location ? ' · ' + escapeHtml(c.location) : ''}</span>
      </div>`
    )
    .join('');
}

function renderDashboardUpcoming() {
  const container = document.getElementById('dashboard-upcoming');
  const items = [];

  state.assignments
    .filter((a) => !a.done && isInWeek(a.dueDate))
    .forEach((a) => {
      items.push({
        type: 'assignment',
        date: a.dueDate,
        sortKey: a.dueDate,
        html: `<div class="dashboard-item${isOverdue(a.dueDate) ? ' overdue' : ''}">
          <span class="dashboard-item-type type-assignment">Due</span>
          <span><strong>${escapeHtml(a.title)}</strong> · ${escapeHtml(a.subject)} · ${formatDate(a.dueDate)}${isOverdue(a.dueDate) ? ' (overdue!)' : ''}</span>
        </div>`,
      });
    });

  state.groupTasks
    .filter((t) => !t.done && isInWeek(t.dueDate))
    .forEach((t) => {
      items.push({
        type: 'group',
        date: t.dueDate,
        sortKey: t.dueDate,
        html: `<div class="dashboard-item${isOverdue(t.dueDate) ? ' overdue' : ''}">
          <span class="dashboard-item-type type-group">Group</span>
          <span><strong>${escapeHtml(t.title)}</strong> · ${escapeHtml(t.assignee)} · ${formatDate(t.dueDate)}</span>
        </div>`,
      });
    });

  items.sort((a, b) => a.sortKey.localeCompare(b.sortKey));

  if (items.length === 0) {
    container.innerHTML = '<p class="empty-state">No assignments due — enjoy the sunshine!</p>';
    return;
  }
  container.innerHTML = items.map((i) => i.html).join('');
}

function renderDashboardStudy() {
  const container = document.getElementById('dashboard-study');
  const sessions = state.studySessions
    .filter((s) => !s.done && isInWeek(s.date))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (sessions.length === 0) {
    container.innerHTML = '<p class="empty-state">No study sessions planned yet.</p>';
    return;
  }

  container.innerHTML = sessions
    .map(
      (s) => `
      <div class="dashboard-item">
        <span class="dashboard-item-type type-study">Study</span>
        <span><strong>${escapeHtml(s.goal)}</strong> · ${escapeHtml(s.subject)} · ${formatDate(s.date)} · ${s.duration} min</span>
      </div>`
    )
    .join('');
}

function renderDashboardGroup() {
  const container = document.getElementById('dashboard-group');
  const tasks = state.groupTasks.filter((t) => !t.done);

  if (tasks.length === 0) {
    container.innerHTML = '<p class="empty-state">All group tasks done — nice teamwork!</p>';
    return;
  }

  container.innerHTML = tasks
    .map(
      (t) => `
      <div class="dashboard-item${isOverdue(t.dueDate) ? ' overdue' : ''}">
        <span class="dashboard-item-type type-group">Task</span>
        <span><strong>${escapeHtml(t.title)}</strong> · ${escapeHtml(t.group)} · ${escapeHtml(t.assignee)}</span>
      </div>`
    )
    .join('');
}

// ── Render: Assignments ────────────────────────────────────

function renderAssignments() {
  const container = document.getElementById('assignments-list');
  const active = state.assignments.filter((a) => !a.done);
  const done = state.assignments.filter((a) => a.done);

  const thisWeek = active.filter((a) => isInWeek(a.dueDate)).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const later = active.filter((a) => !isInWeek(a.dueDate)).sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  let html = '';

  html += renderAssignmentGroup('Due This Week', thisWeek, 'No assignments due this week — you\'re golden!');
  html += renderAssignmentGroup('Later', later, 'Nothing on the horizon yet.');
  html += renderAssignmentGroup('Completed', done, '', true);

  container.innerHTML = html;
}

function renderAssignmentGroup(title, items, emptyMsg, collapsible = false) {
  const openClass = collapsible && items.length > 0 ? ' open' : '';
  const hiddenClass = collapsible && items.length === 0 ? ' hidden' : '';
  const bodyHidden = collapsible && !openClass ? ' style="display:none"' : '';

  let inner = '';
  if (items.length === 0 && emptyMsg) {
    inner = `<p class="empty-state">${emptyMsg}</p>`;
  } else {
    inner = `<div class="list-items"${bodyHidden}>${items.map(renderAssignmentItem).join('')}</div>`;
  }

  return `
    <div class="list-group${collapsible ? ' collapsible' + openClass : ''}${hiddenClass}" ${collapsible ? 'data-collapsible' : ''}>
      <h4>${title}${collapsible && items.length ? ` (${items.length})` : ''}</h4>
      ${inner}
    </div>`;
}

function renderAssignmentItem(a) {
  const overdue = !a.done && isOverdue(a.dueDate);
  return `
    <div class="list-item${a.done ? ' done' : ''}${overdue ? ' overdue' : ''}" data-type="assignment" data-id="${a.id}">
      <input type="checkbox" ${a.done ? 'checked' : ''} aria-label="Mark ${escapeHtml(a.title)} as done">
      <div class="item-body">
        <p class="item-title">${escapeHtml(a.title)}</p>
        <div class="item-meta">
          <span class="badge badge-subject">${escapeHtml(a.subject)}</span>
          <span class="badge badge-priority-${a.priority}">${a.priority}</span>
          <span class="badge badge-date">${formatDate(a.dueDate)}</span>
          ${overdue ? '<span class="badge badge-overdue">Overdue</span>' : ''}
        </div>
        ${a.notes ? `<p class="item-notes">${escapeHtml(a.notes)}</p>` : ''}
      </div>
      <button class="item-delete" aria-label="Delete ${escapeHtml(a.title)}">&times;</button>
    </div>`;
}

// ── Render: Schedule ───────────────────────────────────────

function renderSchedule() {
  renderScheduleGrid();
  renderClassesList();
}

function renderScheduleGrid() {
  const container = document.getElementById('schedule-grid');
  const todayIdx = getTodayDayIndex();
  let html = '';

  for (let day = 1; day <= 5; day++) {
    const dayClasses = state.classes
      .filter((c) => c.day === day)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    const isToday = day === todayIdx;
    html += `
      <div class="schedule-day${isToday ? ' today' : ''}">
        <div class="schedule-day-header">${DAY_NAMES[day]}${isToday ? ' ★' : ''}</div>
        ${dayClasses.length === 0
          ? '<p class="empty-state" style="font-size:0.75rem">Free</p>'
          : dayClasses
              .map(
                (c) => `
            <div class="schedule-block" style="background:${c.color || getSubjectColor(c.subject)}">
              <strong>${escapeHtml(c.subject)}</strong>
              <span>${formatTime(c.startTime)}–${formatTime(c.endTime)}</span>
              ${c.location ? `<span>${escapeHtml(c.location)}</span>` : ''}
            </div>`
              )
              .join('')}
      </div>`;
  }

  container.innerHTML = html;
}

function renderClassesList() {
  const container = document.getElementById('classes-list');
  if (state.classes.length === 0) {
    container.innerHTML = '<p class="empty-state">No classes added yet. Build your timetable above!</p>';
    return;
  }

  const sorted = [...state.classes].sort((a, b) => a.day - b.day || a.startTime.localeCompare(b.startTime));

  container.innerHTML = `
    <div class="list-group">
      <h4>All Classes</h4>
      <div class="list-items">
        ${sorted
          .map(
            (c) => `
          <div class="list-item" data-type="class" data-id="${c.id}">
            <div class="item-body">
              <p class="item-title">${escapeHtml(c.subject)}</p>
              <div class="item-meta">
                <span class="badge badge-date">${DAY_FULL[c.day]}</span>
                <span class="badge badge-date">${formatTime(c.startTime)}–${formatTime(c.endTime)}</span>
                ${c.location ? `<span class="badge badge-subject">${escapeHtml(c.location)}</span>` : ''}
              </div>
            </div>
            <button class="item-delete" aria-label="Delete class">&times;</button>
          </div>`
          )
          .join('')}
      </div>
    </div>`;
}

// ── Render: Study ──────────────────────────────────────────

function renderStudy() {
  const container = document.getElementById('study-list');
  const upcoming = state.studySessions.filter((s) => !s.done).sort((a, b) => a.date.localeCompare(b.date));
  const done = state.studySessions.filter((s) => s.done);

  if (upcoming.length === 0 && done.length === 0) {
    container.innerHTML = '<p class="empty-state">No study sessions yet. Plan one above!</p>';
    return;
  }

  let html = '';
  if (upcoming.length) {
    html += `<div class="list-group"><h4>Upcoming</h4><div class="list-items">${upcoming.map(renderStudyItem).join('')}</div></div>`;
  }
  if (done.length) {
    html += `<div class="list-group collapsible open" data-collapsible><h4>Completed (${done.length})</h4><div class="list-items">${done.map(renderStudyItem).join('')}</div></div>`;
  }

  container.innerHTML = html;
}

function renderStudyItem(s) {
  return `
    <div class="list-item${s.done ? ' done' : ''}" data-type="study" data-id="${s.id}">
      <input type="checkbox" ${s.done ? 'checked' : ''} aria-label="Mark study session as done">
      <div class="item-body">
        <p class="item-title">${escapeHtml(s.goal)}</p>
        <div class="item-meta">
          <span class="badge badge-subject">${escapeHtml(s.subject)}</span>
          <span class="badge badge-date">${formatDate(s.date)}</span>
          <span class="badge badge-date">${s.duration} min</span>
          ${s.duration <= 30 ? '<span class="badge badge-pomodoro">Pomodoro-friendly</span>' : ''}
          ${s.location ? `<span class="tag">${escapeHtml(s.location)}</span>` : ''}
        </div>
      </div>
      <button class="item-delete" aria-label="Delete study session">&times;</button>
    </div>`;
}

// ── Render: Resources ──────────────────────────────────────

function renderResources() {
  renderResourceFilters();
  const container = document.getElementById('resources-list');

  let items = [...state.resources].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (activeResourceFilter !== 'all') {
    items = items.filter((r) => r.tags.some((t) => t.toLowerCase() === activeResourceFilter.toLowerCase()));
  }

  if (items.length === 0) {
    container.innerHTML = '<p class="empty-state">No resources yet. Be the first to share something useful!</p>';
    return;
  }

  container.innerHTML = `
    <div class="list-group">
      <div class="list-items">
        ${items.map(renderResourceItem).join('')}
      </div>
    </div>`;
}

function getAllTags() {
  const tags = new Set();
  state.resources.forEach((r) => r.tags.forEach((t) => tags.add(t)));
  return [...tags].sort();
}

function renderResourceFilters() {
  const container = document.getElementById('resource-filters');
  const tags = getAllTags();
  container.innerHTML = `
    <button class="tag-filter${activeResourceFilter === 'all' ? ' active' : ''}" data-tag="all">All</button>
    ${tags.map((t) => `<button class="tag-filter${activeResourceFilter === t ? ' active' : ''}" data-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join('')}`;
}

function renderResourceItem(r) {
  return `
    <div class="list-item" data-type="resource" data-id="${r.id}">
      <div class="item-body">
        <p class="item-title">${escapeHtml(r.title)}</p>
        <div class="item-meta">
          ${r.tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
          ${r.sharedBy ? `<span class="badge badge-date">by ${escapeHtml(r.sharedBy)}</span>` : ''}
        </div>
        ${r.url ? `<p class="item-notes"><a class="resource-link" href="${escapeHtml(r.url)}" target="_blank" rel="noopener">${escapeHtml(r.url)}</a></p>` : ''}
        ${r.note ? `<p class="item-notes">${escapeHtml(r.note)}</p>` : ''}
        ${r.url ? `<button class="btn btn-copy" data-copy="${escapeHtml(r.url)}">Copy link</button>` : ''}
      </div>
      <button class="item-delete" aria-label="Delete resource">&times;</button>
    </div>`;
}

// ── Render: Group Tasks ────────────────────────────────────

function renderGroup() {
  const container = document.getElementById('group-list');
  const open = state.groupTasks.filter((t) => !t.done).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const done = state.groupTasks.filter((t) => t.done);

  if (open.length === 0 && done.length === 0) {
    container.innerHTML = '<p class="empty-state">No group tasks yet. Add one to coordinate with your crew!</p>';
    return;
  }

  let html = '';
  if (open.length) {
    html += `<div class="list-group"><h4>Open Tasks</h4><div class="list-items">${open.map(renderGroupItem).join('')}</div></div>`;
  }
  if (done.length) {
    html += `<div class="list-group collapsible open" data-collapsible><h4>Completed (${done.length})</h4><div class="list-items">${done.map(renderGroupItem).join('')}</div></div>`;
  }

  container.innerHTML = html;
}

function renderGroupItem(t) {
  const overdue = !t.done && isOverdue(t.dueDate);
  return `
    <div class="list-item${t.done ? ' done' : ''}${overdue ? ' overdue' : ''}" data-type="group" data-id="${t.id}">
      <input type="checkbox" ${t.done ? 'checked' : ''} aria-label="Mark group task as done">
      <div class="avatar" aria-hidden="true">${getInitials(t.assignee)}</div>
      <div class="item-body">
        <p class="item-title">${escapeHtml(t.title)}</p>
        <div class="item-meta">
          <span class="badge badge-subject">${escapeHtml(t.group)}</span>
          <span class="badge badge-date">${escapeHtml(t.assignee)}</span>
          <span class="badge badge-date">${formatDate(t.dueDate)}</span>
          ${overdue ? '<span class="badge badge-overdue">Overdue</span>' : ''}
        </div>
      </div>
      <button class="item-delete" aria-label="Delete group task">&times;</button>
    </div>`;
}

// ── Render all ─────────────────────────────────────────────

function renderAll() {
  renderDashboard();
  renderAssignments();
  renderSchedule();
  renderStudy();
  renderResources();
  renderGroup();
}

// ── Form handlers ──────────────────────────────────────────

function handleAssignmentSubmit(e) {
  e.preventDefault();
  const subjectSelect = document.getElementById('assignment-subject');
  let subject = subjectSelect.value;
  if (subject === 'custom') {
    subject = document.getElementById('assignment-custom-subject').value.trim();
    if (!subject) return;
  }

  state.assignments.push({
    id: generateId(),
    title: document.getElementById('assignment-title').value.trim(),
    subject,
    dueDate: document.getElementById('assignment-due').value,
    priority: document.getElementById('assignment-priority').value,
    notes: document.getElementById('assignment-notes').value.trim(),
    done: false,
    createdAt: todayISO(),
  });

  saveState();
  e.target.reset();
  document.getElementById('assignment-custom-subject-wrap').classList.add('hidden');
  renderAll();
}

function handleClassSubmit(e) {
  e.preventDefault();
  const subject = document.getElementById('class-subject').value;
  state.classes.push({
    id: generateId(),
    subject,
    day: parseInt(document.getElementById('class-day').value, 10),
    startTime: document.getElementById('class-start').value,
    endTime: document.getElementById('class-end').value,
    location: document.getElementById('class-location').value.trim(),
    color: getSubjectColor(subject),
  });

  saveState();
  e.target.reset();
  document.getElementById('class-start').value = '09:00';
  document.getElementById('class-end').value = '10:00';
  renderAll();
}

function handleStudySubmit(e) {
  e.preventDefault();
  state.studySessions.push({
    id: generateId(),
    subject: document.getElementById('study-subject').value,
    date: document.getElementById('study-date').value,
    duration: parseInt(document.getElementById('study-duration').value, 10),
    location: document.getElementById('study-location').value.trim(),
    goal: document.getElementById('study-goal').value.trim(),
    done: false,
  });

  saveState();
  e.target.reset();
  renderAll();
}

function handleResourceSubmit(e) {
  e.preventDefault();
  const tagsRaw = document.getElementById('resource-tags').value.trim();
  const tags = tagsRaw ? tagsRaw.split(',').map((t) => t.trim()).filter(Boolean) : [];

  state.resources.push({
    id: generateId(),
    title: document.getElementById('resource-title').value.trim(),
    url: document.getElementById('resource-url').value.trim(),
    note: document.getElementById('resource-note').value.trim(),
    tags,
    sharedBy: document.getElementById('resource-shared-by').value.trim() || 'Anonymous',
    createdAt: todayISO(),
  });

  saveState();
  e.target.reset();
  renderAll();
}

function handleGroupSubmit(e) {
  e.preventDefault();
  state.groupTasks.push({
    id: generateId(),
    title: document.getElementById('group-title').value.trim(),
    group: document.getElementById('group-name').value,
    assignee: document.getElementById('group-assignee').value.trim(),
    dueDate: document.getElementById('group-due').value,
    done: false,
  });

  saveState();
  e.target.reset();
  renderAll();
}

// ── Toggle / Delete ────────────────────────────────────────

function toggleDone(type, id) {
  const map = {
    assignment: 'assignments',
    study: 'studySessions',
    group: 'groupTasks',
  };
  const key = map[type];
  if (!key) return;
  const item = state[key].find((i) => i.id === id);
  if (item) {
    item.done = !item.done;
    saveState();
    renderAll();
  }
}

function deleteItem(type, id) {
  const map = {
    assignment: 'assignments',
    class: 'classes',
    study: 'studySessions',
    resource: 'resources',
    group: 'groupTasks',
  };
  const key = map[type];
  if (!key) return;
  state[key] = state[key].filter((i) => i.id !== id);
  saveState();
  renderAll();
}

// ── Event delegation ───────────────────────────────────────

function setupEventListeners() {
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => showSection(btn.dataset.section));
  });

  document.getElementById('quick-add-assignment').addEventListener('click', () => {
    showSection('assignments');
    document.getElementById('assignment-title').focus();
  });

  document.getElementById('assignment-form').addEventListener('submit', handleAssignmentSubmit);
  document.getElementById('class-form').addEventListener('submit', handleClassSubmit);
  document.getElementById('study-form').addEventListener('submit', handleStudySubmit);
  document.getElementById('resource-form').addEventListener('submit', handleResourceSubmit);
  document.getElementById('group-form').addEventListener('submit', handleGroupSubmit);

  document.getElementById('assignment-subject').addEventListener('change', (e) => {
    document.getElementById('assignment-custom-subject-wrap').classList.toggle('hidden', e.target.value !== 'custom');
  });

  document.querySelector('.main').addEventListener('click', (e) => {
    const target = e.target;

    if (target.matches('.tag-filter')) {
      activeResourceFilter = target.dataset.tag;
      renderResources();
      return;
    }

    if (target.matches('[data-copy]')) {
      navigator.clipboard.writeText(target.dataset.copy).then(() => {
        const orig = target.textContent;
        target.textContent = 'Copied!';
        setTimeout(() => { target.textContent = orig; }, 1500);
      });
      return;
    }

    const listItem = target.closest('.list-item');
    if (!listItem) {
      const collapsible = target.closest('[data-collapsible] h4');
      if (collapsible) {
        const group = collapsible.closest('[data-collapsible]');
        group.classList.toggle('open');
        const items = group.querySelector('.list-items');
        if (items) items.style.display = group.classList.contains('open') ? '' : 'none';
      }
      return;
    }

    const { type, id } = listItem.dataset;

    if (target.matches('input[type="checkbox"]')) {
      toggleDone(type, id);
      return;
    }

    if (target.matches('.item-delete')) {
      deleteItem(type, id);
    }
  });

  setDefaultDates();
}

function setDefaultDates() {
  const today = todayISO();
  const dueInput = document.getElementById('assignment-due');
  const studyDate = document.getElementById('study-date');
  const groupDue = document.getElementById('group-due');
  if (dueInput && !dueInput.value) dueInput.value = addDays(today, 3);
  if (studyDate && !studyDate.value) studyDate.value = addDays(today, 1);
  if (groupDue && !groupDue.value) groupDue.value = addDays(today, 4);
}

// ── Init ───────────────────────────────────────────────────

function init() {
  loadState();
  setupEventListeners();
  renderAll();
}

document.addEventListener('DOMContentLoaded', init);
