let currentStage = 'initial', currentApplicantId = null;

const CRITERIA = [
  'General Impression','Manner of Speaking','Alertness','Self-confidence',
  'Ability to Present Ideas','Judgment/Emotional Maturity','Ability to Learn',
  'Work Experience','Education/Training','Attitude'
];

function renderScoreRows() {
  const rows = document.getElementById('scoreRows');
  if (!rows) return;
  rows.innerHTML = CRITERIA.map((c,i) => `
    <tr>
      <td>${i+1}</td>
      <td>${c}</td>
      <td><input type="number" class="score-input" id="score_${i}" min="0" max="5" step="0.5" value="" oninput="calcTotal()"/></td>
    </tr>`).join('');
}

function calcTotal() {
  const scores = CRITERIA.map((_,i) => parseFloat(document.getElementById(`score_${i}`)?.value)||0);
  const total = scores.reduce((a,b)=>a+b,0);
  const avg = (total/CRITERIA.length).toFixed(2);
  document.getElementById('scoreTotals').textContent = `${total} / ${avg}`;
}
  { no:1, q:"Tell something about yourself and your family background.", tl:"Sabihin ang tungkol sa iyong sarili at sa iyong pamilya.", hints:"Job of parents • # of siblings • Breadwinner?" },
  { no:2, q:"Why did you leave / are you leaving your current job?", tl:"Bakit ka umalis sa iyong trabaho?" },
  { no:3, q:"What are 3 positive things your last boss would say about you?" },
  { no:4, q:"How do you handle pressure?", tl:"Paano mo pinangagasiwaan ang iyong trabaho na may pressure?" },
  { no:5, q:"When were you most satisfied in your job?", tl:"Kailan ka pinakanasiyahan sa iyong trabaho?" },
  { no:6, q:"What are your goals/plans in life 5 years from now?", tl:"Ano ang iyong mga plano sa buhay limang taon mula ngayon?" },
];
const FINAL_Q = [
  { no:1,  q:"Present the summary of the job profile. What is your idea about the Company and the role?" },
  { no:2,  q:"What is your parameter of being successful?" },
  { no:3,  q:"Tell about your work experience relevant to this job vacancy (duties, KPIs, deliverables)." },
  { no:4,  q:"Cite a situation where an assigned task was not timely completed and how you resolved it." },
  { no:5,  q:"Cite a situation where you were given a task with limited time and resources." },
  { no:6,  q:"What is a big mistake you've made in your career, and what did you learn from it?" },
  { no:7,  q:"What is the biggest weakness you are currently working on?" },
  { no:8,  q:"What kind of a leader are you?" },
  { no:9,  q:'How do you define "flexibility"?' },
  { no:10, q:"Do you know how to use Office Software? Rate yourself: Beginner / Intermediate / Advanced." },
  { no:11, q:"What are the 3 things that will make you stay in one company?" },
  { no:12, q:"Why will I choose you over other candidates?" },
  { no:13, q:"Do you have any questions regarding your application?" },
];

async function loadInterviewPage() {
  await initHRPage();
  const res = await fetch('/api/applicants', { credentials:'same-origin' });
  const applicants = await res.json();
  const sel = document.getElementById('applicantSelect');
  sel.innerHTML = '<option value="">— Select Applicant to Interview —</option>' +
    applicants.map(a => {
      const name = a.first_name ? `${a.last_name}, ${a.first_name}` : a.reference_no;
      return `<option value="${a.id}">${name} – ${a.position_title||'—'}</option>`;
    }).join('');
}

function loadInterviewTool() {
  currentApplicantId = document.getElementById('applicantSelect').value;
  if (!currentApplicantId) { document.getElementById('interviewPanel').style.display='none'; document.getElementById('intEmpty').style.display='block'; return; }
  document.getElementById('interviewPanel').style.display='block';
  document.getElementById('intEmpty').style.display='none';
  renderScoreRows();
  renderQuestions();
}

function setStage(stage) {
  currentStage = stage;
  document.getElementById('btnInitial').classList.toggle('active', stage==='initial');
  document.getElementById('btnFinal').classList.toggle('active', stage==='final');
  renderQuestions();
}

function renderQuestions() {
  const questions = currentStage === 'initial' ? INITIAL_Q : FINAL_Q;
  const label = currentStage === 'initial' ? 'Initial' : 'Final';
  const sel = document.getElementById('applicantSelect');
  const name = sel.options[sel.selectedIndex]?.text || 'Applicant';

  document.getElementById('intPanelTitle').textContent = `${label} Interview`;
  document.getElementById('intPanelSub').textContent = name;

  const area = document.getElementById('intMessages');
  area.innerHTML = `<div class="msg-system">Starting <strong>${label} Interview</strong> for <strong>${name}</strong> — ${new Date().toLocaleDateString('en-PH',{month:'long',day:'numeric',year:'numeric'})}</div>`;

  questions.forEach(item => {
    const tl = item.tl ? `<span class="q-tagalog">(${item.tl})</span>` : '';
    const hints = item.hints ? `<div class="q-hints">• ${item.hints}</div>` : '';
    const q = document.createElement('div'); q.className='msg-question';
    q.innerHTML = `<strong>Q${item.no}.</strong> ${item.q}${tl}${hints}`;
    area.appendChild(q);
    const note = document.createElement('div'); note.className='msg-note';
    note.textContent = '[ Interviewer notes here ]';
    area.appendChild(note);
  });

  const done = document.createElement('div'); done.className='msg-system';
  done.textContent = 'Interview complete. Select recommendation below and save.';
  area.appendChild(done);
  area.scrollTop = area.scrollHeight;
}

function setRec(val) {
  document.getElementById('intRecommendation').value = val;
  document.querySelectorAll('.rec-btn').forEach(b => b.style.opacity = b.textContent.includes(val) ? '1' : '0.4');
}

async function saveInterview() {
  if (!currentApplicantId) { alert('Select an applicant first.'); return; }
  const scores = CRITERIA.map((name,i) => ({
    no: i+1, name, score: parseFloat(document.getElementById(`score_${i}`)?.value)||0
  }));
  const body = {
    applicant_id: currentApplicantId,
    stage: currentStage === 'initial' ? 'Initial' : 'Final',
    date_interviewed: new Date().toISOString().split('T')[0],
    notes: document.getElementById('intNotes').value,
    recommendation: document.getElementById('intRecommendation').value,
    scores,
  };
  const res = await fetch('/api/interviews', { method:'POST', credentials:'same-origin', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
  if (res.ok) { alert('Interview record saved!'); document.getElementById('intNotes').value = ''; }
  else alert('Failed to save interview.');
}

loadInterviewPage();
