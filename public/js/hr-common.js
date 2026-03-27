async function initHRPage() {
  try {
    const res = await fetch('/api/auth/me', { credentials: 'same-origin' });
    if (!res.ok) { window.location.href = '/hr/login.html'; return null; }
    const user = await res.json();
    const name = user.full_name || user.username;
    const el = document.getElementById('topbarUser');
    const sl = document.getElementById('sidebarUser');
    const dt = document.getElementById('todayDate');
    if (el) el.textContent = `👤 ${name}`;
    if (sl) sl.textContent = name;
    if (dt) dt.textContent = new Date().toLocaleDateString('en-PH', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
    // Mark active nav
    document.querySelectorAll('.hr-nav-item').forEach(a => {
      a.classList.toggle('active', window.location.pathname === new URL(a.href).pathname);
    });
    document.getElementById('logoutBtn')?.addEventListener('click', async () => {
      await fetch('/api/auth/logout', { method:'POST', credentials:'same-origin' });
      window.location.href = '/hr/login.html';
    });
    return user;
  } catch { window.location.href = '/hr/login.html'; return null; }
}

function statusBadge(s) {
  return `<span class="badge-status ${s||'Pending'}">${s||'Pending'}</span>`;
}

function fmtDate(d) {
  return d ? new Date(d).toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'}) : '—';
}
