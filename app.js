// Simple chat bot simulation for the dashboard preview
// In production this would connect to an AI API

document.addEventListener('DOMContentLoaded', () => {
  const input = document.querySelector('.chat-input-bar input');
  const btn = document.querySelector('.chat-input-bar button');
  const messages = document.querySelector('.chat-messages');

  if (!input || !btn || !messages) return;

  // Enable the chat widget
  input.disabled = false;
  btn.disabled = false;

  const botReplies = {
    default: "I can help with: generating interview questions, sending application acknowledgements, scheduling interviews, or creating result notifications. Try asking me something!",
    interview: `Here are suggested Initial Interview questions for this applicant:<br/>
      1. Tell something about yourself and your family background.<br/>
      2. Why did you leave / are you leaving your job?<br/>
      3. What are 3 positive things your last boss would say about you?<br/>
      4. How do you handle pressure?<br/>
      5. When were you most satisfied in your job?<br/>
      6. What are your goals 5 years from now?`,
    acknowledge: `Auto-generated acknowledgement:<br/><em>"Thank you for applying to NSB Engineering Design and Fabrication. We have received your application and will review your qualifications. We will contact you within 3–5 business days. Please keep your lines open."</em>`,
    invite: `Auto-generated interview invite:<br/><em>"Dear Applicant, you are invited for an Initial Interview at NSB Engineering. Please bring a valid ID, 2x2 photo, and your complete documents. We look forward to meeting you."</em>`,
    result: `Auto-generated result message:<br/><em>"Dear Applicant, after careful evaluation of your qualifications and interview performance, we are pleased to inform you of your application status. Our HR team will follow up with the next steps."</em>`,
    checklist: `Required documents checklist:<br/>
      ✅ Resume<br/>✅ Photo (1x1/2x2)<br/>✅ Diploma<br/>✅ Transcript of Records (TOR)<br/>
      ✅ Employment Certificate<br/>✅ SSS (E1)<br/>✅ Philhealth ID & MDR<br/>
      ✅ PAG-IBIG ID or MDF<br/>✅ TIN ID or 2316 Form<br/>✅ NBI Clearance`,
  };

  function getReply(text) {
    const t = text.toLowerCase();
    if (t.includes('interview') || t.includes('question')) return botReplies.interview;
    if (t.includes('acknowledge') || t.includes('received') || t.includes('application')) return botReplies.acknowledge;
    if (t.includes('invite') || t.includes('schedule') || t.includes('invitation')) return botReplies.invite;
    if (t.includes('result') || t.includes('passed') || t.includes('rejected') || t.includes('notification')) return botReplies.result;
    if (t.includes('checklist') || t.includes('document') || t.includes('requirement')) return botReplies.checklist;
    return botReplies.default;
  }

  function addMessage(text, type) {
    const div = document.createElement('div');
    div.className = `msg ${type}`;
    div.innerHTML = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  function send() {
    const val = input.value.trim();
    if (!val) return;
    addMessage(val, 'user');
    input.value = '';
    setTimeout(() => addMessage(getReply(val), 'bot'), 600);
  }

  btn.addEventListener('click', send);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
});
