require('dotenv').config();
const bcrypt = require('bcrypt');
const sql = require('mssql');

// Connect directly without pool to avoid single-user conflict
const config = {
  server: process.env.DB_SERVER,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT),
  options: { trustServerCertificate: true, enableArithAbort: true },
  pool: { max: 1, min: 0, idleTimeoutMillis: 5000 },
};

async function reset() {
  const hash = await bcrypt.hash('Admin@2026!', 10);
  let pool;
  try {
    pool = await sql.connect(config);
    await pool.request()
      .input('hash', sql.NVarChar, hash)
      .query(`UPDATE users SET password_hash = @hash WHERE username = 'admin'`);
    console.log('Admin password reset. Login: admin / Admin@2026!');
  } catch (e) {
    console.error('Failed:', e.message);
  } finally {
    if (pool) await pool.close();
    process.exit(0);
  }
}
reset();
