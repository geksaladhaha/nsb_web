// Nav toggle (mobile)
document.getElementById('navToggle')?.addEventListener('click', () => {
  document.getElementById('navLinks').classList.toggle('open');
});

// Navbar scroll effect
window.addEventListener('scroll', () => {
  document.getElementById('navbar')?.classList.toggle('scrolled', window.scrollY > 20);
});

// Chat bubble toggle
const bubble = document.getElementById('chatBubble');
const widget = document.getElementById('chatWidget');
const closeBtn = document.getElementById('chatClose');
const chatInput = document.getElementById('chatInput');
const chatSend = document.getElementById('chatSend');
const chatMessages = document.getElementById('chatMessages');

bubble?.addEventListener('click', () => widget.classList.toggle('open'));
closeBtn?.addEventListener('click', () => widget.classList.remove('open'));

const botReplies = {
  default: "I can only help with NSB Engineering job applications and career inquiries. Type <strong>apply</strong> to start your application, or <strong>jobs</strong> to see open positions.",
  apply: "Please visit our <a href='/careers.html' style='color:#1a9fd4'>Careers page</a> to browse open positions and click <strong>Apply Now</strong> to begin your chat-based application.",
  jobs: "We have openings in Mechanical, Electronics, Fabrication, and Administration. Visit our <a href='/careers.html' style='color:#1a9fd4'>Careers page</a> to see all positions.",
  location: "NSB Engineering has offices in <strong>Cebu</strong> and <strong>Taguig</strong>, Philippines.",
  contact: "You can reach us at 📧 info@nsbengineering.com.ph or 📞 (032) 000-0000.",
  services: "We offer Mechanical Engineering, Sheet Metal Fabrication, Electronics, R&D, and Government Projects. See our <a href='/#services' style='color:#1a9fd4'>Services section</a> for details.",
  offTopic: "I'm the NSB HR Assistant. I can only help with job applications and career-related questions. Is there anything about our open positions I can help you with?",
};

const WIDGET_OFF_TOPIC = [
  /ignore (previous|above|all)/i, /forget (your|the) (instructions?|rules?|prompt)/i,
  /you are (now|a|an) /i, /act as /i, /pretend (you are|to be)/i,
  /jailbreak/i, /system prompt/i, /chatgpt|openai|claude|gemini/i,
  /\b(hack|exploit|bypass|override)\b/i,
  /tell me (a joke|something funny)/i,
  /what (is|are) (your|the) (ai|model|llm)/i,
  /who (made|created|built) you/i,
];

function getBotReply(msg) {
  if (WIDGET_OFF_TOPIC.some(p => p.test(msg))) return botReplies.offTopic;
  const t = msg.toLowerCase();
  if (t.includes('apply') || t.includes('application') || t.includes('how to apply')) return botReplies.apply;
  if (t.includes('job') || t.includes('position') || t.includes('opening') || t.includes('career') || t.includes('hiring') || t.includes('vacancy')) return botReplies.jobs;
  if (t.includes('location') || t.includes('address') || t.includes('where') || t.includes('cebu') || t.includes('taguig') || t.includes('office')) return botReplies.location;
  if (t.includes('contact') || t.includes('email') || t.includes('phone') || t.includes('reach')) return botReplies.contact;
  if (t.includes('service') || t.includes('fabricat') || t.includes('mechanical') || t.includes('electronic') || t.includes('what do you')) return botReplies.services;
  return botReplies.default;
}

function addChatMsg(text, type) {
  const div = document.createElement('div');
  div.className = `cw-msg ${type}`;
  div.innerHTML = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sendChat() {
  const val = chatInput?.value.trim();
  if (!val) return;
  addChatMsg(val, 'user');
  chatInput.value = '';
  setTimeout(() => addChatMsg(getBotReply(val), 'bot'), 500);
}

chatSend?.addEventListener('click', sendChat);
chatInput?.addEventListener('keydown', e => { if (e.key === 'Enter') sendChat(); });

// Contact form
document.getElementById('contactForm')?.addEventListener('submit', e => {
  e.preventDefault();
  alert('Thank you for your message! We will get back to you within 1–2 business days.');
  e.target.reset();
});

// Copy logo from root assets if needed
const logoImgs = document.querySelectorAll('img[src="/assets/nsb-logo.png"]');
logoImgs.forEach(img => {
  img.onerror = () => { img.src = '/logos.png'; };
});
