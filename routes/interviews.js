const express = require('express');
const { getPool, sql } = require('../db/config');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

// Public — save interview from applicant chat (no auth required)
router.post('/public', async (req, res) => {
  const { applicant_id, stage, date_interviewed, notes, recommendation } = req.body;
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('applicant_id', sql.Int, applicant_id)
      .input('stage', sql.NVarChar, stage)
      .input('date_interviewed', sql.Date, date_interviewed)
      .input('notes', sql.NVarChar, notes)
      .input('recommendation', sql.NVarChar, recommendation)
      .query(`INSERT INTO interview_records (applicant_id, stage, date_interviewed, notes, recommendation)
              OUTPUT INSERTED.id VALUES (@applicant_id, @stage, @date_interviewed, @notes, @recommendation)`);

    // Update applicant status to For Interview
    await pool.request()
      .input('id', sql.Int, applicant_id)
      .query(`UPDATE applicants SET status = 'For Interview', updated_at = GETDATE() WHERE id = @id`);

    res.json({ success: true, interview_id: result.recordset[0].id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save interview record + scores
router.post('/', requireAuth, async (req, res) => {
  const { applicant_id, stage, date_interviewed, notes, recommendation, scores } = req.body;
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('applicant_id', sql.Int, applicant_id)
      .input('stage', sql.NVarChar, stage)
      .input('date_interviewed', sql.Date, date_interviewed)
      .input('interviewer_id', sql.Int, req.session.user.id)
      .input('notes', sql.NVarChar, notes)
      .input('recommendation', sql.NVarChar, recommendation)
      .query(`INSERT INTO interview_records (applicant_id, stage, date_interviewed, interviewer_id, notes, recommendation)
              OUTPUT INSERTED.id VALUES (@applicant_id, @stage, @date_interviewed, @interviewer_id, @notes, @recommendation)`);

    const interviewId = result.recordset[0].id;

    // Save scores
    if (scores && scores.length) {
      const total = scores.reduce((s, c) => s + (c.score || 0), 0);
      const average = total / scores.length;
      for (const c of scores) {
        await pool.request()
          .input('interview_id', sql.Int, interviewId)
          .input('criteria_no', sql.Int, c.no)
          .input('criteria_name', sql.NVarChar, c.name)
          .input('score', sql.Decimal, c.score)
          .input('total', sql.Decimal, total)
          .input('average', sql.Decimal, average)
          .query('INSERT INTO interview_scores (interview_id, criteria_no, criteria_name, score, total, average) VALUES (@interview_id, @criteria_no, @criteria_name, @score, @total, @average)');
      }
    }

    res.json({ success: true, interview_id: interviewId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get interviews for an applicant
router.get('/applicant/:id', requireAuth, async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query('SELECT * FROM interview_records WHERE applicant_id = @id ORDER BY created_at DESC');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
