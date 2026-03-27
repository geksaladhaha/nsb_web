const express = require('express');
const { getPool, sql } = require('../db/config');
const { requireAuth } = require('../middleware/auth');
const { sendMail } = require('../utils/mailer');
const router = express.Router();

// Send auto-generated message
router.post('/send', requireAuth, async (req, res) => {
  const { applicant_id, trigger_event, recipient_email, subject, message } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input('applicant_id', sql.Int, applicant_id)
      .input('trigger_event', sql.NVarChar, trigger_event)
      .input('recipient_email', sql.NVarChar, recipient_email)
      .input('subject', sql.NVarChar, subject)
      .input('message', sql.NVarChar, message)
      .query(`INSERT INTO auto_messages (applicant_id, trigger_event, recipient_email, subject, message)
              VALUES (@applicant_id, @trigger_event, @recipient_email, @subject, @message)`);

    await sendMail({ to: recipient_email, subject, html: message });

    await pool.request()
      .input('applicant_id', sql.Int, applicant_id)
      .input('trigger_event', sql.NVarChar, trigger_event)
      .query('UPDATE auto_messages SET is_sent = 1, sent_at = GETDATE() WHERE applicant_id = @applicant_id AND trigger_event = @trigger_event');

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get message logs for an applicant
router.get('/:applicant_id', requireAuth, async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, req.params.applicant_id)
      .query('SELECT * FROM auto_messages WHERE applicant_id = @id ORDER BY created_at DESC');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
