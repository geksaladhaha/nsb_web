async function loadPositions() {
  await initHRPage();
  const res = await fetch('/api/positions', { credentials:'same-origin' });
  const data = await res.json();
  const open = data.filter(p=>p.is_open).length;
  document.getElementById('posSummary').innerHTML = `
    <div class="summary-chip"><span class="chip-val">${data.length}</span><span class="chip-lbl">Total</span></div>
    <div class="summary-chip"><span class="chip-val">${open}</span><span class="chip-lbl">Open</span></div>
    <div class="summary-chip"><span class="chip-val">${data.length-open}</span><span class="chip-lbl">Closed</span></div>
  `;
  renderPositions(data);
}

function renderPositions(data) {
  const grid = document.getElementById('posGrid');
  if (!data.length) {
    grid.innerHTML=`<div class="empty-state"><div class="empty-icon">💼</div><h3>No positions yet</h3><p>Add your first job position.</p></div>`;
    return;
  }
  grid.innerHTML = data.map(p => `
    <div class="pos-card">
      <div class="pos-card-header">
        <div>
          <div class="pos-card-title">${p.title}</div>
          <div class="pos-card-div">${p.division||'—'}</div>
        </div>
        <span class="${p.is_open?'pos-open':'pos-closed'}">${p.is_open?'Open':'Closed'}</span>
      </div>
      <div class="pos-card-meta">
        <span class="pos-tag">⏱ ${p.type||'—'}</span>
        <span class="pos-tag">📍 ${p.location||'—'}</span>
      </div>
      ${p.description ? `<p style="font-size:12px;color:#666;margin-top:10px;line-height:1.5">${p.description}</p>` : ''}
      <div class="pos-card-footer">
        <small style="color:#aaa;font-size:11px">${fmtDate(p.created_at)}</small>
        <button class="toggle-btn" onclick="togglePosition(${p.id})">${p.is_open?'Close Position':'Reopen'}</button>
      </div>
    </div>
  `).join('');
}

async function togglePosition(id) {
  await fetch(`/api/positions/${id}/toggle`, { method:'PATCH', credentials:'same-origin' });
  loadPositions();
}

async function addPosition() {
  const title = document.getElementById('posTitle').value.trim();
  if (!title) { alert('Title is required.'); return; }
  const body = {
    title,
    division: document.getElementById('posDivision').value,
    type: document.getElementById('posType').value,
    location: document.getElementById('posLocation').value,
    description: document.getElementById('posDesc').value,
  };
  const res = await fetch('/api/positions', { method:'POST', credentials:'same-origin', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
  if (res.ok) { alert('Position added!'); document.getElementById('addPosModal').style.display='none'; loadPositions(); }
  else alert('Failed to add position.');
}

loadPositions();
