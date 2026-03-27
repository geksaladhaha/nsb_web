const { getPool } = require('../db/config');

async function logChat({ sessionKey, applicantId, stage, sender, message }) {
  try {
    const pool = await getPool();
    await pool.request()
      .input('session_key', sessionKey)
      .input('applicant_id', applicantId || null)
      .input('stage', stage)
      .input('sender', sender)
      .input('message', message)
      .query(`INSERT INTO bot_logs (session_key, applicant_id, stage, sender, message)
              VALUES (@session_key, @applicant_id, @stage, @sender, @message)`);
  } catch (err) {
    console.error('[LOGGER] Failed to log chat:', err.message);
  }
}

module.exports = { logChat };
