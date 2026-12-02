import { Request, Response, NextFunction } from 'express';
import { loginSchema } from '../validators/auth';
import * as authService from '../services/authService';
import { HttpError } from '../middlewares/errorHandler';

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const result = await authService.login(email, password);
    res.cookie('refreshToken', result.refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/api/v1/auth/refresh', maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.json({ accessToken: result.accessToken, user: result.user });
  } catch (e) { next(e); }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!token) throw new HttpError(401, 'UNAUTHORIZED', 'Missing refresh token');
    const result = await authService.refresh(token);
    res.json({ accessToken: result.accessToken, user: result.user });
  } catch (e) { next(e); }
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie('refreshToken', { path: '/api/v1/auth/refresh' });
  res.json({ ok: true });
}

export async function me(req: Request, res: Response) {
  res.json({ user: req.user });
}