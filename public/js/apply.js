// ===== APPLY PAGE — Chat-Based Application & Interview =====

const params = new URLSearchParams(window.location.search);
const positionId = params.get('position_id');
const positionTitle = params.get('title') || 'Open Position';

document.getElementById('positionTitle').textContent = decodeURIComponent(positionTitle);

// Full AQR form as chat steps — matches F-HRD11-2/EFF:09-16-2022
const appSteps = [
  // --- POSITION ---
  { key: 'position_type', section: null,
    prompt: `Hi! Welcome to NSB Engineering. 👋<br/>I'm your application assistant. You're applying for <strong>${decodeURIComponent(positionTitle)}</strong>.<br/><br/>Is this a <strong>Technical</strong> or <strong>Non-Technical</strong> application?`,
    chips: ['Technical', 'Non-Technical'] },

  // --- PERSONAL INFORMATION ---
  { key: '_section_personal', section: 'PERSONAL INFORMATION', prompt: '📋 Let\'s start with your <strong>Personal Information</strong>. Please answer each question. Type <em>N/A</em> if not applicable.', chips: ['OK, let\'s go!'] },
  { key: 'last_name',       prompt: 'What is your <strong>Last Name</strong>?' },
  { key: 'first_name',      prompt: 'What is your <strong>First Name</strong>?' },
  { key: 'middle_name',     prompt: 'What is your <strong>Middle Name</strong>? (Type N/A if none)' },
  { key: 'address',         prompt: 'What is your <strong>Street / Barangay</strong> address?' },
  { key: 'town_city',       prompt: 'What is your <strong>Town / City</strong>?' },
  { key: 'province',        prompt: 'What is the <strong>Province of your current address</strong>?<br/><small style="opacity:.7">(e.g. Cebu, Metro Manila, Laguna — not your birthplace)</small>' },
  { key: 'age',             prompt: 'What is your <strong>Age</strong>?' },
  { key: 'date_of_birth',   prompt: 'What is your <strong>Date of Birth</strong>? (MM/DD/YYYY)' },
  { key: 'place_of_birth',  prompt: 'What is your <strong>Place of Birth</strong>?' },
  { key: 'religion',        prompt: 'What is your <strong>Religion</strong>? (Type N/A if prefer not to say)' },
  { key: 'telephone',       prompt: 'What is your <strong>Telephone Number</strong>? (Type N/A if none)' },
  { key: 'cellphone',       prompt: 'What is your <strong>Cellphone Number</strong>?' },
  { key: 'email',           prompt: 'What is your <strong>Email Address</strong>?' },
  { key: 'civil_status',    prompt: 'What is your <strong>Civil Status</strong>?', chips: ['Single', 'Married', 'Widowed', 'Separated'] },
  { key: 'spouse_name',     prompt: 'What is your <strong>Spouse\'s Name</strong>? (Type N/A if not married)' },
  { key: 'num_children',    prompt: 'How many <strong>children</strong> do you have? (Type 0 if none)' },
  { key: 'sss_no',          prompt: 'What is your <strong>SSS Number</strong>? (Type N/A if not applicable)' },
  { key: 'philhealth_no',   prompt: 'What is your <strong>Philhealth Number</strong>? (Type N/A if not applicable)' },
  { key: 'pagibig_no',      prompt: 'What is your <strong>PAG-IBIG Number</strong>? (Type N/A if not applicable)' },
  { key: 'tin_no',          prompt: 'What is your <strong>TIN Number</strong>? (Type N/A if not applicable)' },
  { key: 'emergency_contact',  prompt: 'Who is your <strong>Emergency Contact Person</strong>?' },
  { key: 'emergency_relation', prompt: 'What is their <strong>relationship</strong> to you? (e.g. Mother, Spouse, Sibling)' },
  { key: 'emergency_tel',      prompt: 'What is their <strong>contact number</strong>?' },

  // --- EDUCATIONAL BACKGROUND ---
  { key: '_section_edu', section: 'EDUCATIONAL BACKGROUND', prompt: '🎓 Now let\'s fill in your <strong>Educational Background</strong> (from most recent to oldest).', chips: ['Continue'] },
  { key: 'edu_postgrad_school',  prompt: '<strong>Post Graduate</strong> — School name? (Type N/A if not applicable)<br/><small style="opacity:.7">📌 Post Graduate = Master\'s degree (MA, MS, MBA) or Doctorate (PhD) taken after completing college.</small>' },
  { key: 'edu_postgrad_course',  prompt: 'Post Graduate — <strong>Course / Units Earned</strong>? (Type N/A if not applicable)' },
  { key: 'edu_postgrad_years',   prompt: 'Post Graduate — <strong>Year Entered and Year Completed</strong>? (e.g. 2020 – 2022, or N/A)' },
  { key: 'edu_college_school',   prompt: '<strong>College</strong> — School name? (Type N/A if not applicable)' },
  { key: 'edu_college_course',   prompt: 'College — <strong>Course</strong>? (Type N/A if not applicable)' },
  { key: 'edu_college_years',    prompt: 'College — <strong>Year Entered and Year Completed</strong>? (e.g. 2016 – 2020, or N/A)' },
  { key: 'edu_voc_school',       prompt: '<strong>Vocational</strong> — School name? (Type N/A if not applicable)' },
  { key: 'edu_voc_course',       prompt: 'Vocational — <strong>Course</strong>? (Type N/A if not applicable)' },
  { key: 'edu_voc_years',        prompt: 'Vocational — <strong>Year Entered and Year Completed</strong>? (e.g. 2014 – 2015, or N/A)' },
  { key: 'edu_secondary_school', prompt: '<strong>Secondary (High School)</strong> — School name? (Type N/A if not applicable)' },
  { key: 'edu_secondary_years',  prompt: 'Secondary — <strong>Year Entered and Year Completed</strong>? (e.g. 2010 – 2014, or N/A)' },

  // --- TRAININGS & SEMINARS ---
  { key: '_section_training', section: 'TRAININGS & SEMINARS', prompt: '📚 Do you have any <strong>Trainings or Seminars</strong> to add?', chips: ['Yes, I have some', 'No, skip this'] },
  { key: 'training_1', skipIf: '_skip_training', prompt: 'Training 1 — <strong>Topic/Title, Date, Training Provider</strong>? (e.g. "Safety Training, Jan 2023, DOLE")' },
  { key: '_ask_training_2', skipIf: '_skip_training', prompt: 'Do you have another training to add?', chips: ['Yes', 'No, done'] },
  { key: 'training_2', skipIf: '_skip_training_2', prompt: 'Training 2 — <strong>Topic/Title, Date, Training Provider</strong>?' },
  { key: '_ask_training_3', skipIf: '_skip_training_2', prompt: 'One more training?', chips: ['Yes', 'No, done'] },
  { key: 'training_3', skipIf: '_skip_training_3', prompt: 'Training 3 — <strong>Topic/Title, Date, Training Provider</strong>?' },

  // --- REGISTRATION / LICENSE ---
  { key: '_section_license', section: 'REGISTRATION / LICENSE', prompt: '📜 Do you have any <strong>Professional Licenses or Registrations</strong>?', chips: ['Yes, I have one', 'No, skip this'] },
  { key: 'license_1', skipIf: '_skip_license', prompt: 'License 1 — <strong>Type, Registration No., Date Registered, Validity</strong>? (e.g. "PRC – ME, 0123456, Jan 2020, Jan 2025")' },
  { key: '_ask_license_2', skipIf: '_skip_license', prompt: 'Do you have another license to add?', chips: ['Yes', 'No, done'] },
  { key: 'license_2', skipIf: '_skip_license_2', prompt: 'License 2 — <strong>Type, Registration No., Date Registered, Validity</strong>?' },
  { key: '_ask_license_3', skipIf: '_skip_license_2', prompt: 'One more license?', chips: ['Yes', 'No, done'] },
  { key: 'license_3', skipIf: '_skip_license_3', prompt: 'License 3 — <strong>Type, Registration No., Date Registered, Validity</strong>?' },

  // --- EMPLOYMENT RECORD ---
  { key: '_section_emp', section: 'EMPLOYMENT RECORD', prompt: '💼 Let\'s record your <strong>Employment History</strong>. Start with your most recent job. (Type N/A if fresh graduate)', chips: ['OK, let\'s go!'] },
  { key: 'emp1_company',     prompt: 'Job 1 — <strong>Company / Employer</strong>? (Type N/A if fresh graduate)' },
  { key: 'emp1_position',    prompt: 'Job 1 — <strong>Position Held</strong>? (Type N/A if fresh graduate)' },
  { key: 'emp1_dates',       prompt: 'Job 1 — <strong>Date of Employment</strong>? (e.g. Jan 2020 – Dec 2023, or N/A)' },
  { key: 'emp1_reason',      prompt: 'Job 1 — <strong>Reason for Leaving</strong>? (Type N/A if fresh graduate)' },
  { key: 'emp1_description', prompt: 'Job 1 — <strong>Brief Description of Actual Job Performed</strong>? (Type N/A if fresh graduate)' },
  { key: '_ask_emp2', prompt: 'Do you have another job to add?', chips: ['Yes', 'No, done'] },
  { key: 'emp2_company',     skipIf: '_skip_emp2', prompt: 'Job 2 — <strong>Company / Employer</strong>?' },
  { key: 'emp2_position',    skipIf: '_skip_emp2', prompt: 'Job 2 — <strong>Position Held</strong>?' },
  { key: 'emp2_dates',       skipIf: '_skip_emp2', prompt: 'Job 2 — <strong>Date of Employment</strong>?' },
  { key: 'emp2_reason',      skipIf: '_skip_emp2', prompt: 'Job 2 — <strong>Reason for Leaving</strong>?' },
  { key: 'emp2_description', skipIf: '_skip_emp2', prompt: 'Job 2 — <strong>Brief Description</strong>?' },
  { key: '_ask_emp3', skipIf: '_skip_emp2', prompt: 'One more job to add?', chips: ['Yes', 'No, done'] },
  { key: 'emp3_company',     skipIf: '_skip_emp3', prompt: 'Job 3 — <strong>Company / Employer</strong>?' },
  { key: 'emp3_position',    skipIf: '_skip_emp3', prompt: 'Job 3 — <strong>Position Held</strong>?' },
  { key: 'emp3_dates',       skipIf: '_skip_emp3', prompt: 'Job 3 — <strong>Date of Employment</strong>?' },
  { key: 'emp3_reason',      skipIf: '_skip_emp3', prompt: 'Job 3 — <strong>Reason for Leaving</strong>?' },
  { key: 'emp3_description', skipIf: '_skip_emp3', prompt: 'Job 3 — <strong>Brief Description</strong>?' },

  // --- OTHER INFORMATION ---
  { key: '_section_other', section: 'OTHER INFORMATION', prompt: '📝 Almost done! A few more questions.', chips: ['Continue'] },
  { key: 'other_skills',  prompt: 'What are your <strong>Other Technical Skills</strong>? (e.g. AutoCAD, Welding, MS Office — or type N/A)' },
  { key: 'how_known',     prompt: 'How did you <strong>hear about this vacancy</strong>?', chips: ['Friends', 'Referrals', 'Advertisement/Newspaper', 'Online'] },
  { key: 'worked_nsb',    prompt: 'Have you <strong>worked with NSB Engineering</strong> before?', chips: ['Yes', 'No'] },
  { key: '_resume_upload', section: null, prompt: '📎 Last step! Please <strong>upload your Resume in PDF format</strong>.<br/><small style="opacity:.7">Maximum file size: 5MB. PDF only.</small>', isUpload: true },
];

let currentStep = 0;
let collectedData = { position_id: positionId, position_title: positionTitle };
const appMessages = document.getElementById('appMessages');
const appChips = document.getElementById('appChips');
const appInput = document.getElementById('appInput');

// ===== SECTION TRACKER =====
const TRACKER_SECTIONS = [
  { key: '_section_personal',  label: 'Personal',    icon: '👤' },
  { key: '_section_edu',       label: 'Education',   icon: '🎓' },
  { key: '_section_training',  label: 'Trainings',   icon: '📚' },
  { key: '_section_license',   label: 'Licenses',    icon: '📜' },
  { key: '_section_emp',       label: 'Employment',  icon: '💼' },
  { key: '_section_other',     label: 'Other Info',  icon: '📝' },
  { key: '_resume_upload',     label: 'Resume',      icon: '📎' },
];

function buildTracker() {
  const container = document.getElementById('trackerSteps');
  if (!container) return;
  container.innerHTML = TRACKER_SECTIONS.map((s, i) => `
    <div class="tracker-step" id="trkr-${s.key}" title="${s.label}">
      <div class="tracker-dot">${s.icon}</div>
      <span class="tracker-label">${s.label}</span>
    </div>
    ${i < TRACKER_SECTIONS.length - 1 ? '<div class="tracker-line"></div>' : ''}
  `).join('');
}

function updateTracker() {
  const step = appSteps[currentStep];
  if (!step) return;

  // Find which section we're currently in
  let activeSectionKey = null;
  for (let i = currentStep; i >= 0; i--) {
    if (appSteps[i].key.startsWith('_section_') || appSteps[i].key === '_resume_upload') {
      activeSectionKey = appSteps[i].key === '_resume_upload' ? '_resume_upload' : appSteps[i].key;
      break;
    }
  }

  TRACKER_SECTIONS.forEach(s => {
    const el = document.getElementById(`trkr-${s.key}`);
    if (!el) return;
    el.classList.remove('active', 'done');
    // Find section index
    const sIdx = TRACKER_SECTIONS.findIndex(x => x.key === s.key);
    const activeIdx = TRACKER_SECTIONS.findIndex(x => x.key === activeSectionKey);
    if (s.key === activeSectionKey) el.classList.add('active');
    else if (sIdx < activeIdx) el.classList.add('done');
  });
}

// Track step index for each user message so edit knows which step to go back to
const msgStepMap = []; // [{el, stepIndex}]

function addMsg(container, text, type) {
  const div = document.createElement('div');
  div.className = `msg-${type}`;
  div.innerHTML = text;

  // Add edit button on user messages (not chips-only steps like section acks)
  if (type === 'user' && container === appMessages) {
    const stepIdx = currentStep - 1; // step that was just answered
    const step = appStepAt(stepIdx);
    // Only add edit on real data fields (not section acks, not _ask_ gates)
    if (step && !step.key.startsWith('_')) {
      const wrap = document.createElement('div');
      wrap.className = 'msg-user-wrap';
      wrap.appendChild(div);

      const editBtn = document.createElement('button');
      editBtn.className = 'msg-edit-btn';
      editBtn.title = 'Edit this answer';
      editBtn.innerHTML = 'Edit';
      editBtn.onclick = () => editAnswer(stepIdx, div);
      wrap.appendChild(editBtn);

      container.appendChild(wrap);
      container.scrollTop = container.scrollHeight;
      return;
    }
  }

  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function appStepAt(idx) {
  return appSteps[idx] || null;
}

function editAnswer(stepIdx, bubbleEl) {
  const step = appSteps[stepIdx];
  if (!step) return;

  // Disable all other edit buttons while editing
  document.querySelectorAll('.msg-edit-btn').forEach(b => b.disabled = true);

  const oldVal = collectedData[step.key] || '';

  // Inline edit: replace bubble text with an input
  const wrap = bubbleEl.closest('.msg-user-wrap') || bubbleEl.parentElement;
  const originalHTML = bubbleEl.innerHTML;

  bubbleEl.innerHTML = '';
  const inp = document.createElement('input');
  inp.className = 'msg-inline-input';
  inp.value = oldVal;
  inp.placeholder = 'Type correction...';
  bubbleEl.appendChild(inp);

  const saveBtn = document.createElement('button');
  saveBtn.className = 'msg-inline-save';
  saveBtn.textContent = 'Save';
  bubbleEl.appendChild(saveBtn);

  const cancelBtn = document.createElement('button');
  cancelBtn.className = 'msg-inline-cancel';
  cancelBtn.textContent = 'Cancel';
  bubbleEl.appendChild(cancelBtn);

  inp.focus();

  function doSave() {
    const newVal = inp.value.trim();
    if (!newVal) return;
    const err = validateField(step.key, newVal);
    if (err) {
      inp.style.borderColor = '#c8102e';
      inp.title = err;
      inp.placeholder = err;
      return;
    }
    collectedData[step.key] = newVal;
    bubbleEl.innerHTML = newVal;
    document.querySelectorAll('.msg-edit-btn').forEach(b => b.disabled = false);
  }

  function doCancel() {
    bubbleEl.innerHTML = originalHTML;
    document.querySelectorAll('.msg-edit-btn').forEach(b => b.disabled = false);
  }

  saveBtn.onclick = doSave;
  cancelBtn.onclick = doCancel;
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter') doSave();
    if (e.key === 'Escape') doCancel();
  });
}

function showChips(chips) {
  appChips.innerHTML = '';
  chips.forEach(c => {
    const btn = document.createElement('button');
    btn.className = 'chip';
    btn.textContent = c;
    btn.onclick = () => sendAppMessage(c);
    appChips.appendChild(btn);
  });
  // Disable text input — chips only
  appInput.disabled = true;
  appInput.placeholder = 'Please select an option above ↑';
  document.getElementById('appSend').disabled = true;
}

function clearChips() {
  appChips.innerHTML = '';
  // Re-enable text input
  appInput.disabled = false;
  appInput.placeholder = 'Type your answer...';
  document.getElementById('appSend').disabled = false;
}

// ===== INPUT GUARDRAILS =====
// Fields that require specific format validation
const FIELD_RULES = {
  age:          { pattern: /^\d{1,3}$/, msg: "Please enter a valid age (numbers only, e.g. 25)." },
  date_of_birth:{ pattern: /^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4}$/, msg: "Please enter a valid date (MM/DD/YYYY, e.g. 05/14/1998)." },
  cellphone:    { pattern: /^(09|\+639)\d{9}$/, msg: "Please enter a valid Philippine cellphone number (e.g. 09171234567)." },
  email:        { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, msg: "Please enter a valid email address (e.g. juan@email.com)." },
  num_children: { pattern: /^\d{1,2}$/, msg: "Please enter a number (e.g. 0, 1, 2)." },
};

// Off-topic detection — block attempts to misuse the bot
const OFF_TOPIC_PATTERNS = [
  /ignore (previous|above|all)/i,
  /forget (your|the) (instructions?|rules?|prompt)/i,
  /you are (now|a|an) /i,
  /act as /i,
  /pretend (you are|to be)/i,
  /jailbreak/i,
  /system prompt/i,
  /tell me (a joke|something funny|about yourself)/i,
  /what (can you do|are you capable)/i,
  /who (made|created|built) you/i,
  /what (is|are) (your|the) (ai|model|llm)/i,
  /chatgpt|openai|claude|gemini|llama/i,
  /\b(hack|exploit|bypass|override)\b/i,
];

function isOffTopic(text) {
  return OFF_TOPIC_PATTERNS.some(p => p.test(text));
}

function validateField(key, value) {
  const rule = FIELD_RULES[key];
  if (!rule) return null; // no rule = accept anything
  if (value === 'N/A' || value === 'n/a') return null; // N/A always accepted
  if (!rule.pattern.test(value.trim())) return rule.msg;
  return null;
}

function askStep(index) {
  const step = appSteps[index];
  if (!step) return;

  // Handle skipIf — if the skip flag is set, jump over this step
  if (step.skipIf && collectedData[step.skipIf]) {
    currentStep++;
    askStep(currentStep);
    return;
  }

  updateTracker();

  setTimeout(() => {
    if (step.key.startsWith('_section_')) {
      addMsg(appMessages, `<div style="text-align:center;font-size:11px;color:#aaa;padding:4px 0;letter-spacing:1px;text-transform:uppercase">── ${step.section} ──</div>`, 'system');
    }
    addMsg(appMessages, step.prompt, 'bot');

    if (step.isUpload) {
      clearChips();
      appInput.style.display = 'none';
      document.getElementById('appSend').style.display = 'none';
      document.getElementById('uploadLabel').style.display = 'flex';
      document.getElementById('resumeFile').onchange = handleResumeUpload;
      const skipBtn = document.createElement('button');
      skipBtn.className = 'chip';
      skipBtn.textContent = 'Skip for now';
      skipBtn.onclick = () => {
        collectedData._resume_upload = 'skipped';
        appChips.innerHTML = '';
        appInput.style.display = '';
        document.getElementById('appSend').style.display = '';
        document.getElementById('uploadLabel').style.display = 'none';
        addMsg(appMessages, 'Skipped', 'user');
        currentStep++;
        saveApplicationToDB();
      };
      appChips.appendChild(skipBtn);
    } else if (step.chips) {
      showChips(step.chips);
    } else {
      showCorrectBtn();
    }
  }, 400);
}

// Handle resume file upload
async function handleResumeUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  // Validate file
  if (file.type !== 'application/pdf') {
    addMsg(appMessages, '⚠️ Please upload a PDF file only.', 'bot');
    event.target.value = '';
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    addMsg(appMessages, '⚠️ File size must be less than 5MB.', 'bot');
    event.target.value = '';
    return;
  }

  // Show uploading message
  addMsg(appMessages, `📎 Uploading ${file.name}...`, 'user');

  // Upload file
  const formData = new FormData();
  formData.append('resume', file);
  formData.append('reference_no', collectedData.reference_no || 'temp');

  try {
    const res = await fetch('/api/upload/resume', {
      method: 'POST',
      body: formData
    });

    const data = await res.json();

    if (data.success) {
      collectedData._resume_upload = data.path;
      addMsg(appMessages, `✅ Resume uploaded successfully!`, 'bot');
      
      // Reset UI
      appChips.innerHTML = '';
      appInput.style.display = '';
      document.getElementById('appSend').style.display = '';
      document.getElementById('uploadLabel').style.display = 'none';
      event.target.value = '';

      // Move to next step
      currentStep++;
      saveApplicationToDB();
    } else {
      addMsg(appMessages, `⚠️ Upload failed: ${data.error}`, 'bot');
      event.target.value = '';
    }
  } catch (error) {
    addMsg(appMessages, '⚠️ Upload failed. Please try again.', 'bot');
    event.target.value = '';
  }
}

// Just re-enable input for free-text steps (edit buttons are on bubbles now)
function showCorrectBtn() {
  appChips.innerHTML = '';
  appInput.disabled = false;
  appInput.placeholder = 'Type your answer...';
  document.getElementById('appSend').disabled = false;
}

function sendAppMessage(text) {
  text = text.trim();
  if (!text) return;

  // Block off-topic / prompt injection attempts
  if (isOffTopic(text)) {
    clearChips();
    addMsg(appMessages, "I'm only able to assist with your job application for NSB Engineering. Please answer the question above to continue.", 'bot');
    const step = appSteps[currentStep];
    if (step?.chips) showChips(step.chips);
    else showCorrectBtn();
    return;
  }

  // Validate field format if applicable
  const step = appSteps[currentStep];
  if (step && !step.key.startsWith('_section_') && !step.key.startsWith('_ask_')) {
    const err = validateField(step.key, text);
    if (err) {
      addMsg(appMessages, `⚠️ ${err}`, 'bot');
      return;
    }
  }

  clearChips();
  addMsg(appMessages, text, 'user');
  appInput.value = '';

  // Handle optional section Yes/No gates
  if (step) {
    const lc = text.toLowerCase();
    const isNo = lc.startsWith('no') || lc === 'no, skip this' || lc === "no, i'm a fresh graduate" || lc === 'no, done';
    const isYes = lc.startsWith('yes') || lc === 'ok';

    if (step.key === '_section_training') {
      if (isNo) collectedData._skip_training = true;
    } else if (step.key === '_section_license') {
      if (isNo) collectedData._skip_license = true;
    } else if (step.key === '_section_emp') {
      // no skip — Job 1 is always asked
    } else if (step.key === '_ask_training_2') {
      if (isNo) { collectedData._skip_training_2 = true; collectedData._skip_training_3 = true; }
    } else if (step.key === '_ask_training_3') {
      if (isNo) collectedData._skip_training_3 = true;
    } else if (step.key === '_ask_license_2') {
      if (isNo) { collectedData._skip_license_2 = true; collectedData._skip_license_3 = true; }
    } else if (step.key === '_ask_license_3') {
      if (isNo) collectedData._skip_license_3 = true;
    } else if (step.key === '_ask_emp2') {
      if (isNo) { collectedData._skip_emp2 = true; collectedData._skip_emp3 = true; }
    } else if (step.key === '_ask_emp3') {
      if (isNo) collectedData._skip_emp3 = true;
    } else if (!step.key.startsWith('_')) {
      collectedData[step.key] = text;
    }
  }

  currentStep++;

  if (currentStep < appSteps.length) {
    askStep(currentStep);
  } else {
    saveApplicationToDB();
  }
}

async function saveApplicationToDB(isFinal = false) {
  // Section keys are skipped — they're just UI dividers
  const skip = k => k.startsWith('_section_');

  function parseYears(val) {
    if (!val || val === 'N/A') return { entered: '', completed: '' };
    const parts = val.split(/[-–]/);
    return { entered: (parts[0]||'').trim(), completed: (parts[1]||'').trim() };
  }

  // Build education array
  const education = [];
  const eduLevels = [
    { level:'Post Graduate', school:'edu_postgrad_school', course:'edu_postgrad_course', years:'edu_postgrad_years' },
    { level:'College',       school:'edu_college_school',  course:'edu_college_course',  years:'edu_college_years' },
    { level:'Vocational',    school:'edu_voc_school',      course:'edu_voc_course',      years:'edu_voc_years' },
    { level:'Secondary',     school:'edu_secondary_school',course:null,                  years:'edu_secondary_years' },
  ];
  for (const e of eduLevels) {
    const school = collectedData[e.school];
    if (school && school !== 'N/A') {
      const yrs = parseYears(collectedData[e.years]);
      education.push({ level: e.level, school, course: collectedData[e.course]||'', year_entered: yrs.entered, year_completed: yrs.completed });
    }
  }

  // Build employment array
  const employment = [];
  for (let i = 1; i <= 3; i++) {
    const company = collectedData[`emp${i}_company`];
    if (company && company !== 'N/A') {
      employment.push({
        company,
        position_held:   collectedData[`emp${i}_position`]||'',
        date_employed:   collectedData[`emp${i}_dates`]||'',
        reason_leaving:  collectedData[`emp${i}_reason`]||'',
        job_description: collectedData[`emp${i}_description`]||'',
      });
    }
  }

  // Build trainings array
  const trainings = [];
  for (let i = 1; i <= 3; i++) {
    const t = collectedData[`training_${i}`];
    if (t && t !== 'N/A') {
      const parts = t.split(',').map(s => s.trim());
      trainings.push({ topic: parts[0]||t, date: parts[1]||'', provider: parts[2]||'' });
    }
  }

  const payload = {
    applicant: {
      position_id:   positionId ? parseInt(positionId) : null,
      position_type: collectedData.position_type || 'Non-Technical',
    },
    aqr: {
      last_name:           collectedData.last_name        || '',
      first_name:          collectedData.first_name       || '',
      middle_name:         collectedData.middle_name      || '',
      address:             collectedData.address          || '',
      town_city:           collectedData.town_city        || '',
      province:            collectedData.province         || '',
      age:                 parseInt(collectedData.age)    || null,
      date_of_birth:       collectedData.date_of_birth    || null,
      place_of_birth:      collectedData.place_of_birth   || '',
      religion:            collectedData.religion         || '',
      telephone:           collectedData.telephone        || '',
      cellphone:           collectedData.cellphone        || '',
      email:               collectedData.email            || '',
      civil_status:        collectedData.civil_status     || '',
      spouse_name:         collectedData.spouse_name      || '',
      num_children:        parseInt(collectedData.num_children) || 0,
      sss_no:              collectedData.sss_no           || '',
      philhealth_no:       collectedData.philhealth_no    || '',
      pagibig_no:          collectedData.pagibig_no       || '',
      tin_no:              collectedData.tin_no           || '',
      emergency_contact:   collectedData.emergency_contact   || '',
      emergency_relation:  collectedData.emergency_relation  || '',
      emergency_tel:       collectedData.emergency_tel       || '',
      how_did_you_know:    collectedData.how_known        || '',
      worked_with_nsb:     collectedData.worked_nsb === 'Yes' ? 1 : 0,
      other_skills:        collectedData.other_skills     || '',
    },
    education,
    employment,
    trainings,
    resume_path: collectedData._resume_upload && collectedData._resume_upload !== 'skipped' ? collectedData._resume_upload : null,
  };

  try {
    const res = await fetch('/api/aqr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (isFinal) {
      showFinalSuccess(data.reference_no || collectedData.reference_no || 'NSB-ERROR');
    } else {
      showConfirmation(data.reference_no || 'NSB-ERROR');
    }
  } catch (e) {
    if (isFinal) showFinalSuccess(collectedData.reference_no || 'NSB-ERROR');
    else showConfirmation('NSB-ERROR');
  }
}

// ===== REVIEW MODAL =====
let finalPayload = null;

function showConfirmation(ref) {
  collectedData.reference_no = ref;
  // Show review modal instead of just a message
  document.getElementById('reviewRef').textContent = `Ref: ${ref}`;
  document.getElementById('reviewModal').style.display = 'flex';
  switchReviewTab('personal');
}

function switchReviewTab(tab) {
  document.querySelectorAll('.rtab').forEach((b, i) => {
    b.classList.toggle('active', ['personal','education','training','license','employment','other','declaration'][i] === tab);
  });
  const body = document.getElementById('reviewBody');
  const d = collectedData;

  if (tab === 'personal') {
    body.innerHTML = `
      <div class="review-section-label">Personal Information</div>
      <div class="review-grid cols-3">
        <div class="rfield"><label>Last Name</label><input id="r_last_name" value="${d.last_name||''}"/></div>
        <div class="rfield"><label>First Name</label><input id="r_first_name" value="${d.first_name||''}"/></div>
        <div class="rfield"><label>Middle Name</label><input id="r_middle_name" value="${d.middle_name||''}"/></div>
        <div class="rfield"><label>Street / Barangay</label><input id="r_address" value="${d.address||''}"/></div>
        <div class="rfield"><label>Town / City</label><input id="r_town_city" value="${d.town_city||''}"/></div>
        <div class="rfield"><label>Province (Current Address)</label><input id="r_province" value="${d.province||''}"/></div>
        <div class="rfield"><label>Age</label><input id="r_age" value="${d.age||''}"/></div>
        <div class="rfield"><label>Date of Birth</label><input id="r_date_of_birth" value="${d.date_of_birth||''}"/></div>
        <div class="rfield"><label>Place of Birth</label><input id="r_place_of_birth" value="${d.place_of_birth||''}"/></div>
        <div class="rfield"><label>Religion</label><input id="r_religion" value="${d.religion||''}"/></div>
        <div class="rfield"><label>Telephone</label><input id="r_telephone" value="${d.telephone||''}"/></div>
        <div class="rfield"><label>Cellphone</label><input id="r_cellphone" value="${d.cellphone||''}"/></div>
        <div class="rfield"><label>Email Address</label><input id="r_email" value="${d.email||''}"/></div>
        <div class="rfield"><label>Civil Status</label>
          <select id="r_civil_status">
            ${['Single','Married','Widowed','Separated'].map(s=>`<option ${d.civil_status===s?'selected':''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="rfield"><label>Spouse Name</label><input id="r_spouse_name" value="${d.spouse_name||''}"/></div>
        <div class="rfield"><label>No. of Children</label><input id="r_num_children" value="${d.num_children||'0'}"/></div>
        <div class="rfield"><label>SSS #</label><input id="r_sss_no" value="${d.sss_no||''}"/></div>
        <div class="rfield"><label>Philhealth #</label><input id="r_philhealth_no" value="${d.philhealth_no||''}"/></div>
        <div class="rfield"><label>PAG-IBIG #</label><input id="r_pagibig_no" value="${d.pagibig_no||''}"/></div>
        <div class="rfield"><label>TIN #</label><input id="r_tin_no" value="${d.tin_no||''}"/></div>
        <div class="rfield"><label>Emergency Contact</label><input id="r_emergency_contact" value="${d.emergency_contact||''}"/></div>
        <div class="rfield"><label>Relationship</label><input id="r_emergency_relation" value="${d.emergency_relation||''}"/></div>
        <div class="rfield"><label>Emergency Tel.</label><input id="r_emergency_tel" value="${d.emergency_tel||''}"/></div>
      </div>`;
  } else if (tab === 'education') {
    body.innerHTML = `
      ${['Post Graduate','College','Vocational','Secondary'].map((lvl,i) => {
        const keys = [['edu_postgrad_school','edu_postgrad_course','edu_postgrad_years'],
                      ['edu_college_school','edu_college_course','edu_college_years'],
                      ['edu_voc_school','edu_voc_course','edu_voc_years'],
                      ['edu_secondary_school',null,'edu_secondary_years']][i];
        return `<div class="review-section-label">${lvl}</div>
        <div class="review-grid">
          <div class="rfield"><label>School</label><input id="r_${keys[0]}" value="${d[keys[0]]||''}"/></div>
          ${keys[1] ? `<div class="rfield"><label>Course</label><input id="r_${keys[1]}" value="${d[keys[1]]||''}"/></div>` : '<div></div>'}
          <div class="rfield"><label>Year Entered – Completed</label><input id="r_${keys[2]}" value="${d[keys[2]]||''}"/></div>
        </div>`;
      }).join('')}`;
  } else if (tab === 'training') {
    body.innerHTML = `
      <div class="review-section-label">Trainings &amp; Seminars (most recent first)</div>
      <div class="review-grid cols-1">
        ${[1,2,3].map(i=>`<div class="rfield"><label>Training ${i} — Topic, Date, Provider</label><input id="r_training_${i}" value="${d[`training_${i}`]||''}"/></div>`).join('')}
      </div>`;
  } else if (tab === 'license') {
    body.innerHTML = `
      <div class="review-section-label">Registration / License</div>
      <div class="review-grid cols-1">
        ${[1,2,3].map(i=>`<div class="rfield"><label>License ${i} — Type, Reg. No., Date Registered, Validity</label><input id="r_license_${i}" value="${d[`license_${i}`]||''}"/></div>`).join('')}
      </div>`;
  } else if (tab === 'employment') {
    body.innerHTML = [1,2,3].map(i => `
      <div class="review-section-label">Job ${i}</div>
      <div class="review-grid">
        <div class="rfield"><label>Company / Employer</label><input id="r_emp${i}_company" value="${d[`emp${i}_company`]||''}"/></div>
        <div class="rfield"><label>Position Held</label><input id="r_emp${i}_position" value="${d[`emp${i}_position`]||''}"/></div>
        <div class="rfield"><label>Date of Employment</label><input id="r_emp${i}_dates" value="${d[`emp${i}_dates`]||''}"/></div>
        <div class="rfield"><label>Reason for Leaving</label><input id="r_emp${i}_reason" value="${d[`emp${i}_reason`]||''}"/></div>
        <div class="rfield" style="grid-column:span 2"><label>Brief Description</label><textarea id="r_emp${i}_description">${d[`emp${i}_description`]||''}</textarea></div>
      </div>`).join('');
  } else if (tab === 'other') {
    body.innerHTML = `
      <div class="review-section-label">Other Information</div>
      <div class="review-grid cols-1">
        <div class="rfield"><label>Other Technical Skills</label><input id="r_other_skills" value="${d.other_skills||''}"/></div>
        <div class="rfield"><label>How did you hear about this vacancy?</label>
          <select id="r_how_known">
            ${['Friends','Referrals','Online','Advertisement/Newspaper'].map(s=>`<option ${d.how_known===s?'selected':''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="rfield"><label>Worked with NSB before?</label>
          <select id="r_worked_nsb">
            <option ${d.worked_nsb==='Yes'?'selected':''}>Yes</option>
            <option ${d.worked_nsb!=='Yes'?'selected':''}>No</option>
          </select>
        </div>
      </div>`;
  } else if (tab === 'declaration') {
    body.innerHTML = `
      <div class="review-section-label">Declaration / Data Privacy</div>
      <div style="background:#f8faff;border:1px solid #dde5f0;border-radius:10px;padding:16px;font-size:12px;color:#444;line-height:1.8;margin-bottom:16px">
        <p>I declare under the law that everything written in this Applicant's Qualification Resume (AQR) is true and correct and all personal credentials submitted are authentic. I have no objection to reference checks which may be conducted by the company to establish the veracity of my declaration stated herein.</p>
        <br/>
        <p>I hereby express my consent for <strong>NSB Engineering Design and Fabrication</strong> to collect, record, organize, update/modify, retrieve, consult, consolidate, block, erase or destruct my personal data as part of my information. I hereby affirm my right to: (1) be informed; (b) object to processing; (c) access; (d) rectify, suspend or withdraw my personal data; pursuant to the provisions of the <strong>Data Privacy Act of 2012 or RA 10173</strong> and its corresponding Implementing Rules and Regulations.</p>
      </div>
      <div class="review-grid cols-1">
        <div class="rfield">
          <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer">
            <input type="checkbox" id="r_declaration_agree" style="width:16px;height:16px;margin-top:2px;flex-shrink:0" ${d.declaration_agree?'checked':''}/>
            <span style="font-size:13px;color:#0a2d6e;font-weight:600">I have read, understood, and agree to the Declaration and Data Privacy statement above.</span>
          </label>
        </div>
      </div>
      <div class="review-section-label" style="margin-top:20px">Signature</div>
      <div class="review-grid cols-1">
        <div class="rfield">
          <label>Signature over Printed Name</label>
          <div style="border:1.5px solid #e0e8f5;border-radius:8px;padding:12px;background:#fff;min-height:60px;display:flex;align-items:center;justify-content:center;color:#aaa;font-size:13px;font-style:italic">
            [ Digital signature — applicant confirms by submitting ]
          </div>
        </div>
      </div>`;
  }
}

function collectReviewEdits() {
  // Sync edited values back to collectedData
  const fields = ['last_name','first_name','middle_name','address','town_city','province','age',
    'date_of_birth','place_of_birth','religion','telephone','cellphone','email','civil_status',
    'spouse_name','num_children','sss_no','philhealth_no','pagibig_no','tin_no',
    'emergency_contact','emergency_relation','emergency_tel',
    'edu_postgrad_school','edu_postgrad_course','edu_postgrad_years',
    'edu_college_school','edu_college_course','edu_college_years',
    'edu_voc_school','edu_voc_course','edu_voc_years',
    'edu_secondary_school','edu_secondary_years',
    'training_1','training_2','training_3',
    'license_1','license_2','license_3',
    'emp1_company','emp1_position','emp1_dates','emp1_reason','emp1_description',
    'emp2_company','emp2_position','emp2_dates','emp2_reason','emp2_description',
    'emp3_company','emp3_position','emp3_dates','emp3_reason','emp3_description',
    'other_skills','how_known','worked_nsb'];
  fields.forEach(f => {
    const el = document.getElementById(`r_${f}`);
    if (el) collectedData[f] = el.value;
  });
}

async function submitFinal() {
  collectReviewEdits();
  // Check declaration agreement
  const agreed = document.getElementById('r_declaration_agree');
  if (agreed && !agreed.checked) {
    switchReviewTab('declaration');
    alert('Please read and agree to the Declaration and Data Privacy statement before submitting.');
    return;
  }
  collectedData.declaration_agree = true;
  const btn = document.getElementById('reviewSubmitBtn');
  btn.disabled = true;
  btn.textContent = 'Submitting...';
  await saveApplicationToDB(true);
}

function closeReviewModal() {
  document.getElementById('reviewModal').style.display = 'none';
  appInput.disabled = false;
  document.getElementById('appSend').disabled = false;
}

function showFinalSuccess(ref) {
  markSubmitted();
  document.getElementById('reviewModal').style.display = 'none';
  addMsg(appMessages,
    `🎉 Your application has been successfully submitted!<br/>
     <strong>Reference No.: ${ref}</strong><br/>
     We will contact you within 3–5 business days.`,
    'success');
  clearChips();
  appInput.disabled = true;
  document.getElementById('appSend').disabled = true;
  document.getElementById('sidebarRef').style.display = 'block';
  document.getElementById('refNumber').textContent = ref;
  document.getElementById('positionType').textContent = collectedData.position_type || '—';
  document.getElementById('step-application').classList.add('done');
  document.getElementById('step-review').classList.add('active');
}

document.getElementById('appSend').addEventListener('click', () => sendAppMessage(appInput.value));
appInput.addEventListener('keydown', e => { if (e.key === 'Enter') sendAppMessage(appInput.value); });

// Build tracker and start the application flow
buildTracker();
askStep(0);

// ===== INTERVIEW FLOW =====
const intMessages = document.getElementById('intMessages');

const initialQuestions = [
  { no: 1, q: "Tell something about yourself and your family background.", tl: "Sabihin ang tungkol sa iyong sarili at sa iyong pamilya.", hints: "Job of parents • # of siblings • Breadwinner?" },
  { no: 2, q: "Why did you leave / are you leaving your current job?", tl: "Bakit ka umalis sa iyong trabaho o bakit ka aalis sa iyong trabaho?" },
  { no: 3, q: "What are 3 positive things your last boss would say about you?", tl: "Ano ang tatlong positibo na katangian ang nasabi sayo ng iyong boss?" },
  { no: 4, q: "How do you handle pressure?", tl: "Paano mo pinangagasiwaan ang iyong trabaho na may kasamang pressure?" },
  { no: 5, q: "When were you most satisfied in your job?", tl: "Kailan ka pinakanasiyahan sa iyong trabaho?" },
  { no: 6, q: "What are your goals/plans in life 5 years from now?", tl: "Ano ang iyong mga plano/layunin sa buhay limang (5) taon mula ngayon?" },
];

const finalQuestions = [
  { no: 1,  q: "Present the summary of the job profile. What is your idea about the Company and the role?" },
  { no: 2,  q: "What is your parameter of being successful?" },
  { no: 3,  q: "Tell about your work experience relevant to this job vacancy (duties, KPIs, deliverables)." },
  { no: 4,  q: "Cite a situation where an assigned task was not timely completed and how you resolved it." },
  { no: 5,  q: "Cite a situation where you were given a task with limited time and resources." },
  { no: 6,  q: "What is a big mistake you've made in your career, and what did you learn from it?" },
  { no: 7,  q: "What is the biggest weakness you are currently working on?" },
  { no: 8,  q: 'What kind of a leader are you?' },
  { no: 9,  q: 'How do you define "flexibility"?' },
  { no: 10, q: "Do you know how to use Office Software? Rate yourself: Beginner / Intermediate / Advanced." },
  { no: 11, q: "What are the 3 things that will make you stay in one company?" },
  { no: 12, q: "Why will I choose you over other candidates?" },
  { no: 13, q: "Do you have any questions regarding your application?" },
];

function loadInterview(stage) {
  intMessages.innerHTML = '';
  document.getElementById('btnInitial').classList.toggle('active', stage === 'initial');
  document.getElementById('btnFinal').classList.toggle('active', stage === 'final');

  const questions = stage === 'initial' ? initialQuestions : finalQuestions;
  const label = stage === 'initial' ? 'Initial' : 'Final';

  addMsg(intMessages,
    `Starting <strong>${label} Interview</strong> for <strong>[Applicant Name]</strong> – ${decodeURIComponent(positionTitle)}.<br/>
     Date: ${new Date().toLocaleDateString('en-PH', { year:'numeric', month:'long', day:'numeric' })}.`,
    'system');

  questions.forEach((item, i) => {
    setTimeout(() => {
      const hints = item.hints ? `<div class="q-hints">• ${item.hints}</div>` : '';
      const tagalog = item.tl ? `<span class="q-tagalog">(${item.tl})</span>` : '';
      addMsg(intMessages,
        `<strong>Q${item.no}.</strong> ${item.q}${tagalog}${hints}`,
        'question');
      addMsg(intMessages, '[ Interviewer types or records notes here ]', 'note');

      if (i === questions.length - 1) {
        setTimeout(() => {
          addMsg(intMessages, 'Interview complete. Please select recommendation below.', 'system');
          document.getElementById('intRecommendation').style.display = 'flex';
        }, 300);
      }
    }, i * 80);
  });
}

function setRecommendation(value) {
  document.querySelectorAll('.rec-btn').forEach(b => b.style.opacity = '.4');
  event.target.style.opacity = '1';
  event.target.style.fontWeight = '900';
  addMsg(intMessages, `✔ Recommendation set: <strong>${value}</strong>`, 'system');
  intMessages.scrollTop = intMessages.scrollHeight;
}

// Auto-load initial interview
loadInterview('initial');

// ===== LEAVE WARNING =====
// Warn user if they try to close/reload while application is in progress
let appSubmitted = false;

window.addEventListener('beforeunload', (e) => {
  // Only warn if chat has started and not yet submitted
  if (currentStep > 0 && !appSubmitted) {
    e.preventDefault();
    e.returnValue = 'Your application is not yet submitted. Are you sure you want to leave? Your progress will be lost.';
    return e.returnValue;
  }
});

// Mark as submitted so warning is removed after final submit
function markSubmitted() {
  appSubmitted = true;
}
