async function loadReports() {
  await initHRPage();
  const [aRes, pRes] = await Promise.all([
    fetch('/api/applicants', { credentials:'same-origin' }),
    fetch('/api/positions',  { credentials:'same-origin' }),
  ]);
  const applicants = await aRes.json();
  const positions  = await pRes.json();
  const total    = applicants.length;
  const hired    = applicants.filter(a=>a.status==='Hired').length;
  const rejected = applicants.filter(a=>a.status==='Rejected').length;
  const thisMonth = applicants.filter(a => new Date(a.created_at).getMonth() === new Date().getMonth()).length;
  const rate = total ? Math.round((rejected/total)*100) : 0;

  document.getElementById('reportStats').innerHTML = `
    <div class="stat-card-hr blue"><div class="stat-icon">👥</div><div><span class="stat-val">${total}</span><span class="stat-lbl">Total Applicants</span></div></div>
    <div class="stat-card-hr green"><div class="stat-icon">✅</div><div><span class="stat-val">${hired}</span><span class="stat-lbl">Total Hired</span></div></div>
    <div class="stat-card-hr orange"><div class="stat-icon">📅</div><div><span class="stat-val">${thisMonth}</span><span class="stat-lbl">This Month</span></div></div>
    <div class="stat-card-hr red"><div class="stat-icon">📉</div><div><span class="stat-val">${rate}%</span><span class="stat-lbl">Rejection Rate</span></div></div>
    <div class="stat-card-hr teal"><div class="stat-icon">💼</div><div><span class="stat-val">${positions.filter(p=>p.is_open).length}</span><span class="stat-lbl">Open Positions</span></div></div>
  `;

  // Status bar chart
  const statuses = ['Pending','Shortlisted','For Interview','Passed','Hold','Rejected','Hired'];
  const maxS = Math.max(...statuses.map(s => applicants.filter(a=>a.status===s).length), 1);
  document.getElementById('statusChart').innerHTML = statuses.map(s => {
    const count = applicants.filter(a=>a.status===s).length;
    const pct = Math.round((count/maxS)*100);
    return `<div class="bar-row">
      <div class="bar-label">${s}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%"><span>${count}</span></div></div>
      <div class="bar-count">${count}</div>
    </div>`;
  }).join('');

  // Position bar chart
  const byPos = {};
  applicants.forEach(a => { const k = a.position_title||'Unknown'; byPos[k] = (byPos[k]||0)+1; });
  const entries = Object.entries(byPos).sort((a,b)=>b[1]-a[1]);
  const maxP = Math.max(...entries.map(e=>e[1]), 1);
  document.getElementById('posChart').innerHTML = entries.length
    ? entries.map(([pos,cnt]) => `<div class="bar-row">
        <div class="bar-label" style="font-size:11px">${pos}</div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round((cnt/maxP)*100)}%"><span>${cnt}</span></div></div>
        <div class="bar-count">${cnt}</div>
      </div>`).join('')
    : '<div class="empty-state"><div class="empty-icon">📊</div><h3>No data yet</h3></div>';
}

loadReports();
