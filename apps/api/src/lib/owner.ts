import bcrypt from 'bcryptjs';
import { query } from './db';

/** Creates the first owner when the users table is empty and local env is set. */
export async function ensureOwner() {
  const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const password = process.env.OWNER_PASSWORD ?? '';
  if (!email || password.length < 8) return;
  const rows = await query<{ n: number }>('SELECT COUNT(*)::int AS n FROM users');
  if (Number(rows[0]?.n) > 0) return;
  const passwordHash = await bcrypt.hash(password, 10);
  await query(
    'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3)',
    [email, passwordHash, 'owner'],
  );
}
