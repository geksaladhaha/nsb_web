async function loadBotLogs() {
  await initHRPage();
  const res = await fetch('/api/applicants', { credentials:'same-origin' });
  const applicants = await res.json();
  const sel = document.getElementById('applicantSelect');
  sel.innerHTML = '<option value="">— Select Applicant —</option>' +
    applicants.map(a => {
      const name = a.first_name ? `${a.last_name}, ${a.first_name}` : a.reference_no;
      return `<option value="${a.id}">${name} – ${a.position_title||'—'}</option>`;
    }).join('');
}

async function loadLogs() {
  const id = document.getElementById('applicantSelect').value;
  if (!id) { document.getElementById('logsPanel').style.display='none'; document.getElementById('logsEmpty').style.display='block'; return; }

  document.getElementById('logsPanel').style.display='block';
  document.getElementById('logsEmpty').style.display='none';
  document.getElementById('logsArea').innerHTML = '<div class="loading-row">Loading...</div>';

  const res = await fetch(`/api/bot/logs/${id}`, { credentials:'same-origin' });
  const logs = await res.json();

  const sel = document.getElementById('applicantSelect');
  document.getElementById('logsTitle').textContent = sel.options[sel.selectedIndex].text;

  if (!logs.length) { document.getElementById('logsArea').innerHTML='<div class="loading-row">No conversation logs yet.</div>'; return; }

  document.getElementById('logsArea').innerHTML = logs.map(l => {
    const time = new Date(l.created_at).toLocaleTimeString('en-PH',{hour:'2-digit',minute:'2-digit'});
    const isBot = l.sender === 'bot';
    return `<div class="log-msg ${isBot?'log-bot':'log-user'}">
      <div class="log-bubble">${l.message}</div>
      <div class="log-meta">${isBot?'🤖 Bot':'👤 Applicant'} · ${time}</div>
    </div>`;
  }).join('');
}

loadBotLogs();
