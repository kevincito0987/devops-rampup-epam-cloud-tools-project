const mysql = require('mysql2/promise');

const useMockDb =
  process.env.USE_MOCK_DB === 'true' || !process.env.DB_HOST;

let pool = null;

if (!useMockDb) {
  pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    allowPublicKeyRetrieval: true,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    multipleStatements: true,
  });
}

async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

module.exports = {
  pool,
  useMockDb,
  closePool,
};