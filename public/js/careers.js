let allJobs = [];

async function loadPositions() {
  const tbody = document.getElementById('jobsTableBody');
  if (!tbody) return;
  try {
    const res = await fetch('/api/positions');
    allJobs = await res.json();
    // Update hero open count
    const countEl = document.getElementById('openCount');
    if (countEl) countEl.textContent = allJobs.length;
    renderJobs(allJobs);
  } catch (e) {
    tbody.innerHTML = '<tr><td colspan="5" class="loading-row">Failed to load positions. Please try again.</td></tr>';
  }
}

function renderJobs(jobs) {
  const tbody = document.getElementById('jobsTableBody');
  if (!jobs.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="no-results">No positions found matching your search.</td></tr>';
    return;
  }
  tbody.innerHTML = jobs.map(j => {
    const isProject = j.type === 'Project-based';
    const badge = `<span class="job-type-badge ${isProject ? 'project' : 'fulltime'}">${j.type || '—'}</span>`;
    return `
      <tr>
        <td><strong>${j.title}</strong></td>
        <td>${j.division || '—'}</td>
        <td>${badge}</td>
        <td>📍 ${j.location || '—'}</td>
        <td>
          <a href="/apply.html?position_id=${j.id}&title=${encodeURIComponent(j.title)}"
             class="job-apply-btn">Apply Now</a>
        </td>
      </tr>
    `;
  }).join('');
}

function filterJobs() {
  const search = document.getElementById('searchInput')?.value.toLowerCase() || '';
  const location = document.getElementById('locationFilter')?.value || '';
  const type = document.getElementById('typeFilter')?.value || '';

  const filtered = allJobs.filter(j => {
    const matchSearch = !search ||
      j.title?.toLowerCase().includes(search) ||
      j.division?.toLowerCase().includes(search);
    const matchLocation = !location || j.location?.includes(location);
    const matchType = !type || j.type === type;
    return matchSearch && matchLocation && matchType;
  });
  renderJobs(filtered);
}

document.addEventListener('DOMContentLoaded', () => {
  loadPositions();
  document.getElementById('searchInput')?.addEventListener('input', filterJobs);
  document.getElementById('locationFilter')?.addEventListener('change', filterJobs);
  document.getElementById('typeFilter')?.addEventListener('change', filterJobs);
});
