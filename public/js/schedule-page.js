let allSchedules = [];

async function loadSchedule() {
  await initHRPage();
  renderWeekStrip();
  document.getElementById('dateFilter').value = new Date().toISOString().split('T')[0];

  const aRes = await fetch('/api/applicants', { credentials:'same-origin' });
  const applicants = await aRes.json();
  const sel = document.getElementById('applicantSelect');
  sel.innerHTML = applicants.map(a => {
    const name = a.first_name ? `${a.last_name}, ${a.first_name}` : a.reference_no;
    return `<option value="${a.id}">${name} – ${a.position_title||'—'}</option>`;
  }).join('');

  await fetchSchedules();
  document.getElementById('dateFilter').addEventListener('change', renderSchedules);
  document.getElementById('stageFilter').addEventListener('change', renderSchedules);
}

function renderWeekStrip() {
  const strip = document.getElementById('weekStrip');
  const today = new Date();
  const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  let html = '';
  for (let i = -1; i <= 5; i++) {
    const d = new Date(today); d.setDate(today.getDate() + i);
    const isToday = i === 0;
    html += `<div class="day-chip ${isToday?'today':''}" onclick="jumpToDate('${d.toISOString().split('T')[0]}')">
      <div class="day-name">${days[d.getDay()]}</div>
      <div class="day-num">${d.getDate()}</div>
    </div>`;
  }
  strip.innerHTML = html;
}

function jumpToDate(date) {
  document.getElementById('dateFilter').value = date;
  renderSchedules();
}

async function fetchSchedules() {
  const res = await fetch('/api/schedule/all', { credentials:'same-origin' });
  allSchedules = await res.json();
  const initial = allSchedules.filter(s => {
    const d = new Date().toISOString().split('T')[0];
    return s.scheduled_date?.startsWith(d);
  });
  document.getElementById('schedSummary').innerHTML = `
    <div class="summary-chip"><span class="chip-val">${allSchedules.length}</span><span class="chip-lbl">Total Scheduled</span></div>
    <div class="summary-chip"><span class="chip-val">${initial.length}</span><span class="chip-lbl">Today</span></div>
    <div class="summary-chip"><span class="chip-val">${allSchedules.filter(s=>s.stage==='Initial').length}</span><span class="chip-lbl">Initial</span></div>
    <div class="summary-chip"><span class="chip-val">${allSchedules.filter(s=>s.stage==='Final').length}</span><span class="chip-lbl">Final</span></div>
  `;
  renderSchedules();
}

function renderSchedules() {
  const stage = document.getElementById('stageFilter').value;
  const date  = document.getElementById('dateFilter').value;
  const filtered = allSchedules.filter(s =>
    (!stage || s.stage === stage) &&
    (!date  || s.scheduled_date?.startsWith(date))
  );
  const tl = document.getElementById('schedTimeline');
  if (!filtered.length) {
    tl.innerHTML = `<div class="empty-state"><div class="empty-icon">📅</div><h3>No schedules found</h3><p>Try a different date or add a new schedule.</p></div>`;
    return;
  }
  tl.innerHTML = filtered.map(s => {
    const name = s.first_name ? `${s.last_name}, ${s.first_name}` : '—';
    const time = s.scheduled_time ? s.scheduled_time.substring(0,5) : '—';
    return `<div class="timeline-item">
      <div class="timeline-time">${time}</div>
      <div class="timeline-dot"></div>
      <div class="timeline-body">
        <div class="timeline-name">${name}</div>
        <div class="timeline-pos">${s.position_title||'—'}</div>
        <div class="timeline-meta">
          <span class="tl-tag">${s.stage} Interview</span>
          <span class="tl-tag">📍 ${s.location||'NSB Office'}</span>
          <span class="tl-tag">${statusBadge(s.status||'Scheduled')}</span>
        </div>
      </div>
    </div>`;
  }).join('');
}

async function addSchedule() {
  const body = {
    applicant_id: document.getElementById('applicantSelect').value,
    stage: document.getElementById('stageSelect').value,
    scheduled_date: document.getElementById('newDate').value,
    scheduled_time: document.getElementById('newTime').value,
    location: document.getElementById('newLocation').value,
  };
  if (!body.applicant_id || !body.scheduled_date || !body.scheduled_time) { alert('Please fill all required fields.'); return; }
  const res = await fetch('/api/schedule', { method:'POST', credentials:'same-origin', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
  if (res.ok) { alert('Schedule saved!'); document.getElementById('addSchedModal').style.display='none'; fetchSchedules(); }
  else alert('Failed to save.');
}

loadSchedule();
