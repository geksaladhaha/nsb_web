// Step-by-step AQR data collection via chat
const steps = [
  { key: 'position',      prompt: "Hi! Welcome to NSB Engineering. I'm your application assistant. What position are you applying for?" },
  { key: 'position_type', prompt: "Is this a Technical or Non-Technical application?", chips: ['Technical', 'Non-Technical'] },
  { key: 'full_name',     prompt: "What is your full name? (Last Name, First Name, Middle Name)" },
  { key: 'date_of_birth', prompt: "What is your date of birth? (MM/DD/YYYY)" },
  { key: 'place_of_birth',prompt: "What is your place of birth?" },
  { key: 'address',       prompt: "What is your complete address? (Street/Barangay, Town/City, Province)" },
  { key: 'cellphone',     prompt: "What is your cellphone number?" },
  { key: 'email',         prompt: "What is your email address?" },
  { key: 'civil_status',  prompt: "What is your civil status?", chips: ['Single', 'Married', 'Widowed', 'Separated'] },
  { key: 'sss_no',        prompt: "What is your SSS number? (Type N/A if not applicable)" },
  { key: 'philhealth_no', prompt: "What is your Philhealth number? (Type N/A if not applicable)" },
  { key: 'pagibig_no',    prompt: "What is your PAG-IBIG number? (Type N/A if not applicable)" },
  { key: 'tin_no',        prompt: "What is your TIN number? (Type N/A if not applicable)" },
  { key: 'education',     prompt: "What is your highest educational attainment? (e.g. College – BS Mechanical Engineering, University of Cebu)" },
  { key: 'last_employer', prompt: "What is your most recent employer and position held? (Type N/A if fresh graduate)" },
  { key: 'how_known',     prompt: "How did you hear about this vacancy?", chips: ['Friends', 'Referrals', 'Online', 'Advertisement/Newspaper'] },
  { key: 'worked_nsb',    prompt: "Have you worked with NSB Engineering before?", chips: ['Yes', 'No'] },
];

function getStep(index) {
  return steps[index] || null;
}

function getTotalSteps() {
  return steps.length;
}

module.exports = { getStep, getTotalSteps, steps };
