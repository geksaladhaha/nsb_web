// Generates reference numbers like NSB-2026-0042
async function generateRef(pool, sql) {
  const year = new Date().getFullYear();
  const result = await pool.request().query(
    `SELECT COUNT(*) AS total FROM applicants WHERE YEAR(created_at) = ${year}`
  );
  const count = result.recordset[0].total + 1;
  return `NSB-${year}-${String(count).padStart(4, '0')}`;
}

module.exports = { generateRef };
