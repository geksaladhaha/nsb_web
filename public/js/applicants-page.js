let allApplicants = [], currentApplicant = null, currentProfile = null;

const STATUSES = ['Pending','Shortlisted','For Interview','Passed','Hold','Rejected','Hired'];

const MSG_TEMPLATES = {
  application_submitted: (n,p,r) => ({ subject:'Application Received – NSB Engineering', body:`Dear ${n},\n\nThank you for applying for the ${p} role. Your reference number is ${r}. We will reach out within 3–5 business days.\n\nBest regards,\nNSB Engineering HR Team` }),
  shortlisted:           (n,p)   => ({ subject:'Interview Invitation – NSB Engineering',  body:`Dear ${n},\n\nYou have been shortlisted for an Initial Interview for the ${p} role. Please bring a valid ID and 2x2 photo.\n\nBest regards,\nNSB Engineering HR Team` }),
  initial_passed:        (n,p)   => ({ subject:'Initial Interview Result – NSB Engineering', body:`Dear ${n},\n\nCongratulations! You passed the Initial Interview for the ${p} role. You are invited for a Final Interview. Details to follow.\n\nBest regards,\nNSB Engineering HR Team` }),
  final_hire:            (n,p)   => ({ subject:'Job Offer – NSB Engineering', body:`Dear ${n},\n\nWe are pleased to offer you the ${p} role at NSB Engineering. Our HR team will send your job offer details shortly.\n\nBest regards,\nNSB Engineering HR Team` }),
  final_hold:            (n)     => ({ subject:'Application Update – NSB Engineering', body:`Dear ${n},\n\nThank you for your time. We are placing your application on file and will contact you should a suitable opening arise.\n\nBest regards,\nNSB Engineering HR Team` }),
  final_reject:          (n)     => ({ subject:'Application Update – NSB Engineering', body:`Dear ${n},\n\nAfter careful evaluation, we regret to inform you that we will not be moving forward with your application at this time.\n\nBest regards,\nNSB Engineering HR Team` }),
  onboarding:            (n)     => ({ subject:'Onboarding Documents – NSB Engineering', body:`Dear ${n},\n\nWelcome to NSB Engineering! Please prepare: Resume, Photo, Diploma, TOR, Employment Certificate, SSS, Philhealth, PAG-IBIG, TIN, NBI Clearance.\n\nBest regards,\nNSB Engineering HR Team` }),
};

async function loadApplicants() {
  await initHRPage();
  const res = await fetch('/api/applicants', { credentials:'same-origin' });
  allApplicants = await res.json();

  // Summary strip
  const total = allApplicants.length;
  const pending = allApplicants.filter(a=>a.status==='Pending').length;
  const shortlisted = allApplicants.filter(a=>a.status==='Shortlisted').length;
  const hired = allApplicants.filter(a=>a.status==='Hired').length;
  const rejected = allApplicants.filter(a=>a.status==='Rejected').length;
  document.getElementById('appSummary').innerHTML = `
    <div class="summary-chip"><span class="chip-val">${total}</span><span class="chip-lbl">Total</span></div>
    <div class="summary-chip"><span class="chip-val">${pending}</span><span class="chip-lbl">Pending</span></div>
    <div class="summary-chip"><span class="chip-val">${shortlisted}</span><span class="chip-lbl">Shortlisted</span></div>
    <div class="summary-chip"><span class="chip-val">${hired}</span><span class="chip-lbl">Hired</span></div>
    <div class="summary-chip"><span class="chip-val">${rejected}</span><span class="chip-lbl">Rejected</span></div>
  `;

  renderTable(allApplicants);
  document.getElementById('searchInput').addEventListener('input', filterTable);
  document.getElementById('statusFilter').addEventListener('change', filterTable);
  const id = new URLSearchParams(window.location.search).get('id');
  if (id) openProfile(parseInt(id));
}

function filterTable() {
  const q = document.getElementById('searchInput').value.toLowerCase();
  const s = document.getElementById('statusFilter').value;
  renderTable(allApplicants.filter(a => {
    const name = `${a.last_name||''} ${a.first_name||''} ${a.position_title||''}`.toLowerCase();
    return (!q || name.includes(q)) && (!s || a.status === s);
  }));
}

function renderTable(data) {
  const tbody = document.getElementById('appTable');
  if (!data.length) {
    tbody.innerHTML=`<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">👥</div><h3>No applicants found</h3><p>Try adjusting your search or filters.</p></div></td></tr>`;
    return;
  }
  tbody.innerHTML = data.map(a => {
    const first = a.first_name ? a.first_name[0] : '?';
    const last  = a.last_name  ? a.last_name[0]  : '';
    const name  = a.first_name ? `${a.last_name}, ${a.first_name}` : '—';
    return `<tr>
      <td><small style="color:#888;font-family:monospace">${a.reference_no||'—'}</small></td>
      <td><div class="applicant-cell">
        <div class="avatar">${first}${last}</div>
        <div><div class="app-name">${name}</div><div class="app-email">${a.email||''}</div></div>
      </div></td>
      <td>${a.position_title||'—'}</td>
      <td><span style="font-size:11px;background:#f0f4fb;padding:2px 8px;border-radius:8px;color:#0a4fa6">${a.position_type||'—'}</span></td>
      <td>${statusBadge(a.status)}</td>
      <td>${fmtDate(a.created_at)}</td>
      <td><button class="action-btn" onclick="openProfile(${a.id})">View Profile</button></td>
    </tr>`;
  }).join('');
}

async function openProfile(id) {
  currentApplicant = id;
  document.getElementById('profileModal').style.display = 'flex';
  document.getElementById('modalBody').innerHTML = '<div class="loading-row">Loading...</div>';

  const res = await fetch(`/api/applicants/${id}`, { credentials:'same-origin' });
  currentProfile = await res.json();
  const { applicant, aqr, education, employment } = currentProfile;

  document.getElementById('modalName').textContent =
    aqr ? `${aqr.last_name}, ${aqr.first_name} ${aqr.middle_name||''}` : applicant.reference_no;

  // Status select
  const sel = document.getElementById('statusSelect');
  sel.innerHTML = STATUSES.map(s => `<option ${s===applicant.status?'selected':''}>${s}</option>`).join('');

  switchTab('info');
}

async function switchTab(tab) {
  document.querySelectorAll('.tab-btn').forEach((b,i) => b.classList.toggle('active', ['info','edu','emp','interview'][i]===tab));
  const { applicant, aqr, education, employment } = currentProfile;
  const body = document.getElementById('modalBody');

  if (tab === 'info') {
    body.innerHTML = aqr ? `
      <div class="info-grid">
        <div class="info-item"><label>Full Name</label><span>${aqr.last_name}, ${aqr.first_name} ${aqr.middle_name||''}</span></div>
        <div class="info-item"><label>Date of Birth</label><span>${fmtDate(aqr.date_of_birth)}</span></div>
        <div class="info-item"><label>Place of Birth</label><span>${aqr.place_of_birth||'—'}</span></div>
        <div class="info-item"><label>Civil Status</label><span>${aqr.civil_status||'—'}</span></div>
        <div class="info-item"><label>Address</label><span>${aqr.address||'—'}, ${aqr.town_city||''}, ${aqr.province||''}</span></div>
        <div class="info-item"><label>Cellphone</label><span>${aqr.cellphone||'—'}</span></div>
        <div class="info-item"><label>Email</label><span>${aqr.email||'—'}</span></div>
        <div class="info-item"><label>SSS #</label><span>${aqr.sss_no||'—'}</span></div>
        <div class="info-item"><label>Philhealth #</label><span>${aqr.philhealth_no||'—'}</span></div>
        <div class="info-item"><label>PAG-IBIG #</label><span>${aqr.pagibig_no||'—'}</span></div>
        <div class="info-item"><label>TIN #</label><span>${aqr.tin_no||'—'}</span></div>
        <div class="info-item"><label>Position Applied</label><span>${applicant.position_title||'—'} (${applicant.position_type||'—'})</span></div>
        <div class="info-item"><label>Reference No.</label><span>${applicant.reference_no}</span></div>
        <div class="info-item"><label>Status</label><span>${statusBadge(applicant.status)}</span></div>
        <div class="info-item"><label>How did you know?</label><span>${aqr.how_did_you_know||'—'}</span></div>
        <div class="info-item"><label>Worked with NSB?</label><span>${aqr.worked_with_nsb?'Yes':'No'}</span></div>
      </div>` : '<p class="loading-row">No AQR data submitted yet.</p>';
  } else if (tab === 'edu') {
    body.innerHTML = education?.length ? `
      <table class="hr-table"><thead><tr><th>Level</th><th>School</th><th>Course</th><th>Year Entered</th><th>Year Completed</th></tr></thead>
      <tbody>${education.map(e=>`<tr><td>${e.level||'—'}</td><td>${e.school||'—'}</td><td>${e.course||'—'}</td><td>${e.year_entered||'—'}</td><td>${e.year_completed||'—'}</td></tr>`).join('')}</tbody></table>`
      : '<p class="loading-row">No education records.</p>';
  } else if (tab === 'emp') {
    body.innerHTML = employment?.length ? `
      <table class="hr-table"><thead><tr><th>Company</th><th>Position</th><th>Date</th><th>Reason for Leaving</th></tr></thead>
      <tbody>${employment.map(e=>`<tr><td>${e.company||'—'}</td><td>${e.position_held||'—'}</td><td>${e.date_employed||'—'}</td><td>${e.reason_leaving||'—'}</td></tr>`).join('')}</tbody></table>`
      : '<p class="loading-row">No employment records.</p>';
  } else if (tab === 'interview') {
    body.innerHTML = '<div class="loading-row">Loading...</div>';
    const ref = currentProfile?.applicant?.reference_no;
    const email = currentProfile?.aqr?.email || '';
    const firstName = currentProfile?.aqr?.first_name || 'Applicant';
    const interviewLink = `/interview.html?ref=${ref}`;

    const res = await fetch(`/api/interviews/applicant/${currentApplicant}`, { credentials:'same-origin' });
    const records = await res.json();

    const inviteSection = `
      <div style="background:#f0f6ff;border:1px solid #c5d3e8;border-radius:12px;padding:16px 18px;margin-bottom:20px">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
          <div>
            <strong style="font-size:13px;color:#0a2d6e">📨 Send Initial Interview Invite</strong><br/>
            <span style="font-size:12px;color:#666">Interview link tied to reference: <strong>${ref}</strong></span><br/>
            <a href="${interviewLink}" target="_blank" style="font-size:11px;color:#0a4fa6;word-break:break-all">${window.location.origin}${interviewLink}</a>
          </div>
          <button onclick="sendInterviewInvite(${currentApplicant},'${email}','${ref}','${firstName}')"
            style="background:linear-gradient(135deg,#0a4fa6,#1a9fd4);color:#fff;border:none;border-radius:8px;padding:9px 18px;font-size:13px;font-weight:700;cursor:pointer">
            📧 Send Invite to ${email||'applicant'}
          </button>
        </div>
      </div>`;

    if (!records.length) {
      body.innerHTML = inviteSection + `
        <div class="empty-state">
          <div class="empty-icon">🎙️</div>
          <h3>No interview answers yet</h3>
          <p>Send the invite above. Once the applicant completes the chat interview, their answers will appear here.</p>
        </div>`;
      return;
    }

    body.innerHTML = inviteSection + records.map(r => {
      const lines = (r.notes || '').split('\n').filter(l => l.trim());
      const qaHtml = lines.map(l => {
        if (/^Q\d+\./.test(l)) return `<div style="font-weight:700;color:#0a2d6e;margin-top:12px;font-size:13px">${l}</div>`;
        if (l.startsWith('A:')) return `<div style="color:#333;font-size:13px;padding:8px 12px;background:#f5f8ff;border-radius:8px;margin-top:4px;border-left:3px solid #1a9fd4">${l.replace('A:','').trim()}</div>`;
        return '';
      }).join('');
      return `
        <div style="border:1px solid #eef2f9;border-radius:12px;overflow:hidden;margin-bottom:14px">
          <div style="background:linear-gradient(90deg,#0a2d6e,#1a6fc4);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center">
            <strong>${r.stage} Interview</strong>
            <span style="font-size:11px;opacity:.85">${fmtDate(r.date_interviewed)} · ${statusBadge(r.recommendation||'Pending HR Review')}</span>
          </div>
          <div style="padding:16px">${qaHtml||'<p style="color:#aaa;font-size:13px">No detailed answers recorded.</p>'}</div>
        </div>`;
    }).join('');
  } else if (tab === 'msgs') {
    const res = await fetch(`/api/messages/${currentApplicant}`, { credentials:'same-origin' });
    const msgs = await res.json();
    body.innerHTML = msgs.length ? `
      <table class="hr-table"><thead><tr><th>Trigger</th><th>Subject</th><th>Sent</th><th>Date</th></tr></thead>
      <tbody>${msgs.map(m=>`<tr><td>${m.trigger_event}</td><td>${m.subject||'—'}</td><td>${m.is_sent?'✅':'⏳'}</td><td>${fmtDate(m.created_at)}</td></tr>`).join('')}</tbody></table>`
      : '<p class="loading-row">No messages sent yet.</p>';
  }
}

async function sendInterviewInvite(applicantId, email, ref, firstName) {
  if (!email) { alert('No email address on file for this applicant.'); return; }
  const interviewLink = `${window.location.origin}/interview.html?ref=${ref}`;
  const res = await fetch('/api/messages/send', {
    method: 'POST', credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      applicant_id: applicantId,
      trigger_event: 'shortlisted',
      recipient_email: email,
      subject: 'Initial Interview Invitation – NSB Engineering',
      message: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
          <div style="background:linear-gradient(135deg,#0a2d6e,#1a9fd4);padding:28px 32px;border-radius:12px 12px 0 0;text-align:center">
            <h2 style="color:#fff;margin:0">NSB Engineering</h2>
            <p style="color:rgba(255,255,255,.8);margin:4px 0 0;font-size:13px">Design and Fabrication</p>
          </div>
          <div style="background:#fff;padding:32px;border:1px solid #e0e8f5;border-top:none;border-radius:0 0 12px 12px">
            <p style="font-size:15px;color:#333">Dear <strong>${firstName}</strong>,</p>
            <p style="font-size:14px;color:#555;line-height:1.7">
              Congratulations! You have been shortlisted for an <strong>Initial Interview</strong> at NSB Engineering.
            </p>
            <div style="background:#f5f8ff;border:1px solid #dde5f0;border-radius:10px;padding:14px 18px;margin:18px 0">
              <p style="margin:0;font-size:12px;color:#0a2d6e"><strong>Your Reference Number:</strong></p>
              <p style="margin:6px 0 0;font-size:20px;font-weight:900;color:#0a4fa6">${ref}</p>
            </div>
            <p style="font-size:14px;color:#555;line-height:1.7">
              Please complete your <strong>Initial Interview</strong> online by clicking the button below.
              Answer each question honestly — this is a chat-based interview at your own pace.
            </p>
            <div style="text-align:center;margin:28px 0">
              <a href="${interviewLink}"
                 style="background:linear-gradient(135deg,#0a4fa6,#1a9fd4);color:#fff;padding:14px 32px;border-radius:50px;text-decoration:none;font-size:14px;font-weight:700;display:inline-block">
                Start Initial Interview →
              </a>
            </div>
            <p style="font-size:12px;color:#888">Or copy: <a href="${interviewLink}" style="color:#0a4fa6">${interviewLink}</a></p>
            <hr style="border:none;border-top:1px solid #eef2f9;margin:20px 0"/>
            <p style="font-size:12px;color:#aaa">NSB Engineering Design and Fabrication — Cebu &amp; Taguig, Philippines</p>
          </div>
        </div>`
    })
  });
  if (res.ok) {
    alert(`✅ Interview invite sent to ${email}`);
    // Update applicant status to Shortlisted
    await fetch(`/api/applicants/${applicantId}/status`, {
      method: 'PATCH', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Shortlisted' })
    });
    loadApplicants();
  } else {
    alert('Failed to send invite. Check mail configuration in .env');
  }
}

async function saveStatus() {
  const status = document.getElementById('statusSelect').value;
  await fetch(`/api/applicants/${currentApplicant}/status`, {
    method:'PATCH', credentials:'same-origin',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ status })
  });
  alert(`Status updated to: ${status}`);
  closeModal();
  loadApplicants();
}

function openScheduleFromProfile() {
  document.getElementById('schedModal').style.display = 'flex';
  document.getElementById('schedDate').value = new Date().toISOString().split('T')[0];
}

async function saveSchedule() {
  const body = {
    applicant_id: currentApplicant,
    stage: document.getElementById('schedStage').value,
    scheduled_date: document.getElementById('schedDate').value,
    scheduled_time: document.getElementById('schedTime').value,
    location: document.getElementById('schedLocation').value,
  };
  const res = await fetch('/api/schedule', { method:'POST', credentials:'same-origin', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
  if (res.ok) { alert('Schedule saved!'); document.getElementById('schedModal').style.display='none'; }
  else alert('Failed to save schedule.');
}

function openSendMessage() {
  document.getElementById('msgModal').style.display = 'flex';
  previewMsg();
}

function previewMsg() {
  const tpl = document.getElementById('msgTemplate').value;
  const aqr = currentProfile?.aqr;
  const name = aqr ? `${aqr.first_name} ${aqr.last_name}` : 'Applicant';
  const pos = currentProfile?.applicant?.position_title || 'the position';
  const ref = currentProfile?.applicant?.reference_no || '—';
  const fn = MSG_TEMPLATES[tpl];
  const msg = fn ? fn(name, pos, ref) : { subject:'', body:'' };
  document.getElementById('msgPreview').innerHTML = `<strong>${msg.subject}</strong><pre style="white-space:pre-wrap;font-size:12px;margin-top:8px">${msg.body}</pre>`;
}

async function sendMessage() {
  const tpl = document.getElementById('msgTemplate').value;
  const aqr = currentProfile?.aqr;
  const name = aqr ? `${aqr.first_name} ${aqr.last_name}` : 'Applicant';
  const pos = currentProfile?.applicant?.position_title || 'the position';
  const ref = currentProfile?.applicant?.reference_no || '—';
  const fn = MSG_TEMPLATES[tpl];
  const msg = fn(name, pos, ref);
  await fetch('/api/messages/send', {
    method:'POST', credentials:'same-origin',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ applicant_id: currentApplicant, trigger_event: tpl, recipient_email: aqr?.email||'', subject: msg.subject, message: msg.body })
  });
  alert('Message sent!');
  document.getElementById('msgModal').style.display = 'none';
}

function closeModal() { document.getElementById('profileModal').style.display='none'; }

loadApplicants();
