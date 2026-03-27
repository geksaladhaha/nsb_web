const express = require('express');
const { getPool, sql } = require('../db/config');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

// Get today's schedule
router.get('/today', requireAuth, async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT s.*, f.first_name, f.last_name, p.title AS position_title
      FROM interview_schedule s
      LEFT JOIN applicants a ON s.applicant_id = a.id
      LEFT JOIN aqr_forms f ON a.id = f.applicant_id
      LEFT JOIN job_positions p ON a.position_id = p.id
      WHERE CAST(s.scheduled_date AS DATE) = CAST(GETDATE() AS DATE)
      ORDER BY s.scheduled_time
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all schedules
router.get('/all', requireAuth, async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT s.*, f.first_name, f.last_name, p.title AS position_title
      FROM interview_schedule s
      LEFT JOIN applicants a ON s.applicant_id = a.id
      LEFT JOIN aqr_forms f ON a.id = f.applicant_id
      LEFT JOIN job_positions p ON a.position_id = p.id
      ORDER BY s.scheduled_date DESC, s.scheduled_time
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add schedule
router.post('/', requireAuth, async (req, res) => {
  const { applicant_id, stage, scheduled_date, scheduled_time, location } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input('applicant_id', sql.Int, applicant_id)
      .input('interviewer_id', sql.Int, req.session.user.id)
      .input('stage', sql.NVarChar, stage)
      .input('scheduled_date', sql.Date, scheduled_date)
      .input('scheduled_time', sql.NVarChar, scheduled_time)
      .input('location', sql.NVarChar, location || 'NSB Engineering Office')
      .query(`INSERT INTO interview_schedule (applicant_id, interviewer_id, stage, scheduled_date, scheduled_time, location)
              VALUES (@applicant_id, @interviewer_id, @stage, @scheduled_date, @scheduled_time, @location)`);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
