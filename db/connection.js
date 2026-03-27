require('dotenv').config();
const sql = require('mssql');

const config = {
  server: process.env.DB_SERVER,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT),
  options: {
    trustServerCertificate: true, // for local dev
    enableArithAbort: true,
  },
};

let pool;

async function getPool() {
  if (!pool) {
    pool = await sql.connect(config);
    console.log('Connected to MSSQL');
  }
  return pool;
}

module.exports = { getPool, sql };
