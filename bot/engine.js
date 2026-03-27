const { getStep, getTotalSteps } = require('./flows/application-flow');
const { logChat } = require('../utils/logger');

// Process a message in the application bot flow
async function processApplicationMessage(sessionData, userMessage) {
  const { sessionKey, applicantId, currentStep, collectedData } = sessionData;

  // Save user message
  await logChat({ sessionKey, applicantId, stage: 'application', sender: 'user', message: userMessage });

  // Store the answer for the current step
  const step = getStep(currentStep);
  if (step) collectedData[step.key] = userMessage;

  const nextStep = currentStep + 1;
  const nextQuestion = getStep(nextStep);

  let botReply;
  let isComplete = false;

  if (nextQuestion) {
    botReply = nextQuestion.prompt;
  } else {
    botReply = `Thank you! Your application has been submitted. Your reference number is <strong>${collectedData.reference_no || 'pending'}</strong>. We will contact you within 3–5 business days. 🎉`;
    isComplete = true;
  }

  await logChat({ sessionKey, applicantId, stage: 'application', sender: 'bot', message: botReply });

  return {
    reply: botReply,
    chips: nextQuestion?.chips || [],
    nextStep,
    isComplete,
    collectedData,
  };
}

// Keyword fallback for HR bot
function hrKeywordReply(message) {
  const t = message.toLowerCase();
  if (t.includes('interview') || t.includes('question')) return 'I can generate interview guide questions. Which stage — Initial or Final?';
  if (t.includes('initial'))  return 'Starting Initial Interview questions...';
  if (t.includes('final'))    return 'Starting Final Interview questions...';
  if (t.includes('schedule')) return 'Opening interview schedule...';
  if (t.includes('applicant'))return 'Showing applicant list...';
  return "I can help with interview questions, scheduling, or applicant status. What do you need?";
}

module.exports = { processApplicationMessage, hrKeywordReply };
