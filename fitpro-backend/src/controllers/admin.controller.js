import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db/index.js';

export const loginAdmin = async (req, res) => {
  const { email, password } = req.body;

  const result = await pool.query(
    'SELECT * FROM admin_users WHERE email=$1',
    [email]
  );

  const admin = result.rows[0];
  if (!admin) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const valid = await bcrypt.compare(password, admin.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  res.json({ step: 'SECURITY_CODE_REQUIRED' });
};

export const verifySecurityCode = async (req, res) => {
  const { email, security_code } = req.body;

  const result = await pool.query(
    'SELECT * FROM admin_users WHERE email=$1',
    [email]
  );

  const admin = result.rows[0];
  if (!admin) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const valid = await bcrypt.compare(
    security_code,
    admin.security_code_hash
  );

  if (!valid) {
    return res.status(401).json({ error: 'Invalid security code' });
  }

  const token = jwt.sign(
    { adminId: admin.id },
    process.env.JWT_SECRET,
    { expiresIn: '12h' }
  );

  res.json({ access_token: token });
};
import bcrypt from 'bcryptjs';
import { pool } from '../db/index.js';

export const changeSecurityCode = async (req, res) => {
  const adminId = req.admin.adminId;
  const { current_code, new_code } = req.body;

  // اعتبارسنجی ساده
  if (!current_code || !new_code) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  if (new_code.length < 8) {
    return res.status(400).json({ error: 'Security code too short' });
  }

  // دریافت ادمین
  const result = await pool.query(
    'SELECT security_code_hash FROM admin_users WHERE id=$1',
    [adminId]
  );

  const admin = result.rows[0];
  if (!admin) {
    return res.sendStatus(401);
  }

  // بررسی کد فعلی
  const valid = await bcrypt.compare(
    current_code,
    admin.security_code_hash
  );

  if (!valid) {
    return res.status(403).json({ error: 'Invalid current security code' });
  }

  // هش کد جدید
  const newHash = await bcrypt.hash(new_code, 12);

  // ذخیره
  await pool.query(
    'UPDATE admin_users SET security_code_hash=$1 WHERE id=$2',
    [newHash, adminId]
  );

  res.json({ success: true });
};
