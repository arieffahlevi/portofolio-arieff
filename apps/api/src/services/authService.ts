import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../lib/db';
import { HttpError } from '../middlewares/errorHandler';

export async function login(email: string, password: string) {
  const rows = await query<any>('SELECT id, email, password_hash, role FROM users WHERE email=$1', [email]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new HttpError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }
  const accessToken = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET!, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET!, { expiresIn: '7d' });
  return { accessToken, refreshToken, user: { id: user.id, email: user.email, role: user.role } };
}

export async function refresh(refreshToken: string) {
  try {
    const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as { id: string };
    const rows = await query<any>('SELECT id, email, role FROM users WHERE id=$1', [payload.id]);
    const user = rows[0];
    if (!user) throw new Error('not found');
    const accessToken = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET!, { expiresIn: '15m' });
    return { accessToken, user };
  } catch {
    throw new HttpError(401, 'INVALID_REFRESH', 'Invalid refresh token');
  }
}