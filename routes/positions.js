const express = require('express');
const { getPool, sql } = require('../db/config');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

// Public — get open positions
router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .query('SELECT * FROM job_positions WHERE is_open = 1 ORDER BY created_at DESC');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// HR — add position
router.post('/', requireAuth, async (req, res) => {
  const { title, division, type, location, description } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input('title', sql.NVarChar, title)
      .input('division', sql.NVarChar, division)
      .input('type', sql.NVarChar, type)
      .input('location', sql.NVarChar, location)
      .input('description', sql.NVarChar, description || '')
      .query('INSERT INTO job_positions (title, division, type, location, description) VALUES (@title, @division, @type, @location, @description)');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// HR — toggle open/close
router.patch('/:id/toggle', requireAuth, async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, req.params.id)
      .query('UPDATE job_positions SET is_open = 1 - is_open WHERE id = @id');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
