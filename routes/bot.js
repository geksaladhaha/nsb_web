const express = require('express');
const { getPool, sql } = require('../db/config');
const { processApplicationMessage, hrKeywordReply } = require('../bot/engine');
const { getStep } = require('../bot/flows/application-flow');
const { initialQuestions, finalQuestions } = require('../bot/flows/interview-flow');
const router = express.Router();

// Start or resume application bot session
router.post('/application/start', async (req, res) => {
  const sessionKey = `app_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  const firstStep = getStep(0);
  res.json({ sessionKey, reply: firstStep.prompt, chips: firstStep.chips || [], step: 0 });
});

// Process applicant message
router.post('/application/message', async (req, res) => {
  const { sessionKey, message, currentStep, collectedData } = req.body;
  try {
    const result = await processApplicationMessage(
      { sessionKey, applicantId: collectedData?.applicant_id, currentStep, collectedData: collectedData || {} },
      message
    );
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// HR bot — get initial interview questions
router.get('/interview/initial', (req, res) => {
  res.json(initialQuestions);
});

// HR bot — get final interview questions
router.get('/interview/final', (req, res) => {
  res.json(finalQuestions);
});

// HR bot — keyword message handler
router.post('/hr/message', (req, res) => {
  const { message } = req.body;
  res.json({ reply: hrKeywordReply(message) });
});

// Get bot logs for an applicant
router.get('/logs/:applicant_id', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, req.params.applicant_id)
      .query('SELECT * FROM bot_logs WHERE applicant_id = @id ORDER BY created_at ASC');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
