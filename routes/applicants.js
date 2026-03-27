const express = require('express');
const { getPool, sql } = require('../db/config');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

// Public — get applicant by reference number (for interview chat)
router.get('/by-ref/:ref', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('ref', sql.NVarChar, req.params.ref)
      .query(`SELECT a.*, p.title AS position_title
              FROM applicants a
              LEFT JOIN job_positions p ON a.position_id = p.id
              WHERE a.reference_no = @ref`);
    if (!result.recordset.length) return res.status(404).json({ error: 'Not found' });
    const applicant = result.recordset[0];
    const aqr = await pool.request()
      .input('id', sql.Int, applicant.id)
      .query('SELECT * FROM aqr_forms WHERE applicant_id = @id');
    res.json({ applicant, aqr: aqr.recordset[0] || null });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// HR — get all applicants with position info
router.get('/', requireAuth, async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT a.*, p.title AS position_title, p.division,
             f.first_name, f.last_name, f.email, f.cellphone
      FROM applicants a
      LEFT JOIN job_positions p ON a.position_id = p.id
      LEFT JOIN aqr_forms f ON a.id = f.applicant_id
      ORDER BY a.created_at DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// HR — get single applicant full profile
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const pool = await getPool();
    const id = req.params.id;
    const [applicant, aqr, education, employment, trainings] = await Promise.all([
      pool.request().input('id', sql.Int, id)
        .query('SELECT a.*, p.title AS position_title FROM applicants a LEFT JOIN job_positions p ON a.position_id = p.id WHERE a.id = @id'),
      pool.request().input('id', sql.Int, id).query('SELECT * FROM aqr_forms WHERE applicant_id = @id'),
      pool.request().input('id', sql.Int, id).query('SELECT * FROM aqr_education WHERE applicant_id = @id'),
      pool.request().input('id', sql.Int, id).query('SELECT * FROM aqr_employment WHERE applicant_id = @id'),
      pool.request().input('id', sql.Int, id).query('SELECT * FROM aqr_trainings WHERE applicant_id = @id'),
    ]);
    res.json({
      applicant: applicant.recordset[0],
      aqr: aqr.recordset[0],
      education: education.recordset,
      employment: employment.recordset,
      trainings: trainings.recordset,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// HR — update applicant status
router.patch('/:id/status', requireAuth, async (req, res) => {
  const { status } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('status', sql.NVarChar, status)
      .query('UPDATE applicants SET status = @status, updated_at = GETDATE() WHERE id = @id');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
