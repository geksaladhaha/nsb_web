// ===== APPLICANT-FACING INITIAL INTERVIEW CHAT =====
const params     = new URLSearchParams(window.location.search);
const refNo      = params.get('ref');
const intMessages = document.getElementById('intMessages');
const intInput    = document.getElementById('intInput');
const intChips    = document.getElementById('intChips');

let applicantId   = null;
let currentQ      = 0;
let answers       = {};

const QUESTIONS = [
  {
    key: 'q1_background',
    prompt: "Tell something about yourself and your family background.",
    tagalog: "Sabihin ang tungkol sa iyong sarili at sa iyong pamilya.",
    hints: ["Job of your parents", "Number of siblings", "Are you the breadwinner?", "Living arrangements"],
  },
  {
    key: 'q2_leaving',
    prompt: "Why did you leave / are you leaving your current job?",
    tagalog: "Bakit ka umalis sa iyong trabaho o bakit ka aalis sa iyong trabaho?",
  },
  {
    key: 'q3_boss',
    prompt: "What are 3 positive things your last boss would say about you?",
    tagalog: "Ano ang tatlong positibo na katangian ang nasabi sayo ng iyong boss?",
  },
  {
    key: 'q4_pressure',
    prompt: "How do you handle pressure?",
    tagalog: "Paano mo pinangagasiwaan ang iyong trabaho na may kasamang pressure?",
  },
  {
    key: 'q5_satisfied',
    prompt: "When were you most satisfied in your job?",
    tagalog: "Kailan ka pinakanasiyahan sa iyong trabaho?",
  },
  {
    key: 'q6_goals',
    prompt: "What are your goals and plans in life 5 years from now?",
    tagalog: "Ano ang iyong mga plano/layunin sa buhay limang (5) taon mula ngayon?",
  },
];

function addMsg(text, type) {
  const div = document.createElement('div');
  div.className = `msg-${type}`;
  div.innerHTML = text;
  intMessages.appendChild(div);
  intMessages.scrollTop = intMessages.scrollHeight;
}

function showChips(chips) {
  intChips.innerHTML = '';
  chips.forEach(c => {
    const btn = document.createElement('button');
    btn.className = 'chip';
    btn.textContent = c;
    btn.onclick = () => sendAnswer(c);
    intChips.appendChild(btn);
  });
}

function clearChips() { intChips.innerHTML = ''; }

function askQuestion(index) {
  const q = QUESTIONS[index];
  if (!q) return;
  setTimeout(() => {
    const hints = q.hints ? `<div style="font-size:11px;opacity:.7;margin-top:4px">• ${q.hints.join(' &nbsp;• ')}</div>` : '';
    const tl    = q.tagalog ? `<div style="font-style:italic;font-size:11px;opacity:.75;margin-top:3px">(${q.tagalog})</div>` : '';
    addMsg(`<strong>Q${index+1}.</strong> ${q.prompt}${tl}${hints}`, 'bot');
    clearChips();
  }, 500);
}

function sendAnswer(text) {
  text = text?.trim();
  if (!text) return;
  clearChips();
  addMsg(text, 'user');
  intInput.value = '';

  const q = QUESTIONS[currentQ];
  if (q) answers[q.key] = text;
  currentQ++;

  if (currentQ < QUESTIONS.length) {
    askQuestion(currentQ);
  } else {
    submitInterview();
  }
}

async function submitInterview() {
  addMsg('Thank you for completing the initial interview. Saving your responses...', 'bot');
  intInput.disabled = true;
  document.getElementById('intSend').disabled = true;
  document.getElementById('intInputRow').style.opacity = '0.5';

  // Build notes from all answers in Q/A format
  const notes = QUESTIONS.map((q, i) =>
    `Q${i+1}. ${q.prompt}\nA: ${answers[q.key] || '—'}`
  ).join('\n\n');

  try {
    const res = await fetch('/api/interviews/public', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        applicant_id: applicantId,
        stage: 'Initial',
        date_interviewed: new Date().toISOString().split('T')[0],
        notes,
        answers,
        recommendation: 'Pending HR Review',
        scores: [],
      }),
    });

    if (res.ok) {
      intMessages.innerHTML = '';
      const done = document.createElement('div');
      done.className = 'int-done-msg';
      done.innerHTML = `
        <strong>🎉 Initial Interview Submitted!</strong><br/><br/>
        Thank you for completing your initial interview for NSB Engineering.<br/>
        Your responses have been recorded and will be reviewed by our HR team.<br/><br/>
        <strong>Reference No.:</strong> ${refNo}<br/>
        <strong>Status:</strong> Pending HR Review<br/><br/>
        We will contact you within 3–5 business days regarding the next steps.
      `;
      intMessages.appendChild(done);
      document.getElementById('intInputRow').style.display = 'none';
      document.getElementById('step-result').classList.add('active');
    } else {
      addMsg('There was an error saving your responses. Please try again or contact HR.', 'bot');
    }
  } catch (e) {
    addMsg('Connection error. Please check your internet and try again.', 'bot');
  }
}

async function init() {
  if (!refNo) {
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('errorState').style.display = 'block';
    return;
  }

  try {
    const res = await fetch(`/api/applicants/by-ref/${encodeURIComponent(refNo)}`);
    if (!res.ok) throw new Error('Not found');
    const data = await res.json();

    applicantId = data.applicant.id;
    const name = data.aqr
      ? `${data.aqr.first_name} ${data.aqr.last_name}`
      : data.applicant.reference_no;

    document.getElementById('sidebarName').textContent = name;
    document.getElementById('sidebarPosition').textContent = data.applicant.position_title || '—';
    document.getElementById('sidebarRef').textContent = refNo;
    document.getElementById('introBadge').textContent = `Ref: ${refNo}`;

    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('interviewPanel').style.display = 'flex';

    // Welcome message
    setTimeout(() => {
      addMsg(`Hello <strong>${data.aqr?.first_name || 'Applicant'}</strong>! Welcome to your Initial Interview for NSB Engineering. I'll be asking you ${QUESTIONS.length} questions. Please answer as honestly and completely as you can. Let's begin!`, 'bot');
      askQuestion(0);
    }, 600);

  } catch (e) {
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('errorState').style.display = 'block';
  }
}

document.getElementById('intSend').addEventListener('click', () => sendAnswer(intInput.value));
intInput.addEventListener('keydown', e => { if (e.key === 'Enter') sendAnswer(intInput.value); });

init();
