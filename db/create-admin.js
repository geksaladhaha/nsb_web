require('dotenv').config();
const bcrypt = require('bcrypt');
const { getPool, sql } = require('./config');

async function createAdmin() {
  const hash = await bcrypt.hash('Admin@2026!', 10);
  const pool = await getPool();
  await pool.request()
    .input('username', sql.NVarChar, 'admin')
    .input('hash', sql.NVarChar, hash)
    .input('full_name', sql.NVarChar, 'NSB Administrator')
    .input('role', sql.NVarChar, 'admin')
    .query(`
      IF NOT EXISTS (SELECT 1 FROM users WHERE username = @username)
        INSERT INTO users (username, password_hash, full_name, role)
        VALUES (@username, @hash, @full_name, @role)
      ELSE
        UPDATE users SET password_hash = @hash WHERE username = @username
    `);
  console.log('Admin user ready. Login: admin / Admin@2026!');
  process.exit(0);
}
createAdmin().catch(e => { console.error(e.message); process.exit(1); });
