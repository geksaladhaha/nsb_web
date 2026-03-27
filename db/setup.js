require('dotenv').config();
const sql = require('mssql');
const fs = require('fs');
const path = require('path');

const config = {
  server: process.env.DB_SERVER,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT),
  options: { trustServerCertificate: true, enableArithAbort: true },
};

async function runSqlFile(pool, filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  // Split on GO statements
  const batches = content.split(/^\s*GO\s*$/im).filter(b => b.trim());
  for (const batch of batches) {
    if (batch.trim()) await pool.request().query(batch);
  }
}

async function setup() {
  let pool;
  try {
    pool = await sql.connect(config);
    console.log('[DB] Connected to SQL Server...');

    // Create database
    await pool.request().query(`
      IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'NSB_HR')
        CREATE DATABASE NSB_HR;
    `);
    console.log('[DB] Database NSB_HR ready.');

    // Switch to NSB_HR and run schema
    await pool.request().query('USE NSB_HR;');
    await runSqlFile(pool, path.join(__dirname, 'schema.sql'));
    console.log('[DB] Schema applied.');

    // Run seed data
    await runSqlFile(pool, path.join(__dirname, 'seed.sql'));
    console.log('[DB] Seed data inserted.');

    console.log('[DB] Setup complete.');
  } catch (err) {
    console.error('[DB] Setup failed:', err.message);
  } finally {
    if (pool) await pool.close();
  }
}

setup();
