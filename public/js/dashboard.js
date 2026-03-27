async function loadDashboard() {
  const user = await initHRPage();
  if (!user) return;

  fetch('/api/positions', { credentials:'same-origin' }).then(r=>r.json()).then(d => {
    document.getElementById('statPositions').textContent = d.length;
  });

  fetch('/api/applicants', { credentials:'same-origin' }).then(r=>r.json()).then(data => {
    document.getElementById('statApplicants').textContent = data.length;
    document.getElementById('statHired').textContent    = data.filter(a=>a.status==='Hired').length;
    document.getElementById('statRejected').textContent = data.filter(a=>a.status==='Rejected').length;
    document.getElementById('pipePending').textContent     = data.filter(a=>a.status==='Pending').length;
    document.getElementById('pipeShortlisted').textContent = data.filter(a=>a.status==='Shortlisted').length;
    document.getElementById('pipeInterview').textContent   = data.filter(a=>a.status==='For Interview').length;
    document.getElementById('pipeHired').textContent       = data.filter(a=>a.status==='Hired').length;

    const tbody = document.getElementById('applicantsTable');
    if (!data.length) { tbody.innerHTML='<tr><td colspan="5" class="loading-row">No applicants yet.</td></tr>'; return; }
    tbody.innerHTML = data.slice(0,8).map(a => {
      const name = a.first_name ? `${a.last_name}, ${a.first_name}` : a.reference_no;
      return `<tr>
        <td>${name}</td>
        <td>${a.position_title||'—'}</td>
        <td>${statusBadge(a.status)}</td>
        <td>${fmtDate(a.created_at)}</td>
        <td><a href="/hr/applicants.html?id=${a.id}" class="action-btn">View</a></td>
      </tr>`;
    }).join('');
  });

  fetch('/api/schedule/today', { credentials:'same-origin' }).then(r=>r.json()).then(data => {
    document.getElementById('statToday').textContent = data.length;
    const list = document.getElementById('scheduleList');
    if (!data.length) { list.innerHTML='<li class="no-schedule">No interviews today.</li>'; return; }
    list.innerHTML = data.map(s => {
      const name = s.first_name ? `${s.last_name}, ${s.first_name}` : '—';
      const time = s.scheduled_time ? s.scheduled_time.substring(0,5) : '—';
      return `<li><span class="sched-time">${time}</span><span class="sched-name">${name}</span><span class="sched-stage">${s.stage}</span></li>`;
    }).join('');
  }).catch(() => {
    document.getElementById('statToday').textContent = '0';
    document.getElementById('scheduleList').innerHTML = '<li class="no-schedule">No schedule data.</li>';
  });
}
loadDashboard();
