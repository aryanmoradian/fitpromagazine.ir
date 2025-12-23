import bcrypt from 'bcryptjs';
import { pool } from './db.js';

const run = async () => {
  const email = 'admin@fitpromag.com';
  const password = 'FitPro@Admin2025';
  const securityCode = 'SGJJ@WW83U#';

  const passwordHash = await bcrypt.hash(password, 12);
  const securityHash = await bcrypt.hash(securityCode, 12);

  await pool.query(
    `INSERT INTO admin_users (email, password_hash, security_code_hash)
     VALUES ($1, $2, $3)`,
    [email, passwordHash, securityHash]
  );

  console.log('Admin created');
  process.exit();
};

run();
