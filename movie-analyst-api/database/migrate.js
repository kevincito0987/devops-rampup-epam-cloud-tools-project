require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { pool, useMockDb } = require('../config/db');

async function runMigrations() {
  if (useMockDb || !pool) {
    throw new Error(
      'Modo mock activo o falta DB_HOST. Configura USE_MOCK_DB=false y las variables DB_* en .env'
    );
  }

  const migrationsDir = path.join(__dirname, 'migrations');
  if (!fs.existsSync(migrationsDir)) {
    fs.mkdirSync(migrationsDir, { recursive: true });
  }

  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith('.sql'))
    .sort();

  const conn = await pool.getConnection();
  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        filename VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    for (const file of files) {
      const [applied] = await conn.query(
        'SELECT id FROM schema_migrations WHERE filename = ? LIMIT 1',
        [file]
      );

      if (applied.length > 0) {
        console.log(`Omitida (ya aplicada): ${file}`);
        continue;
      }

      const sqlContent = fs.readFileSync(path.join(migrationsDir, file), 'utf8');

      await conn.beginTransaction();
      try {
        await conn.query(sqlContent);
        await conn.query(
          'INSERT INTO schema_migrations (filename) VALUES (?)',
          [file]
        );
        await conn.commit();
        console.log(`Aplicada con éxito: ${file}`);
      } catch (err) {
        await conn.rollback();
        throw err;
      }
    }
  } finally {
    conn.release();
    await pool.end();
  }
}

runMigrations().catch((err) => {
  console.error('Error en migraciones:', err);
  process.exitCode = 1;
});