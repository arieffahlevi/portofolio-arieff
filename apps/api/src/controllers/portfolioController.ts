import { Request, Response, NextFunction } from 'express';
import { portfolioCreateSchema, portfolioUpdateSchema } from '../validators/portfolio';
import * as repo from '../repositories/portfolioRepo';
import { HttpError } from '../middlewares/errorHandler';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const isAdmin = req.user?.role === 'owner' || req.user?.role === 'admin';
    const status = isAdmin ? (req.query.status as string) : 'published';
    const { data, total } = await repo.list({ status, category: req.query.category as string, q: req.query.q as string, page, limit });
    res.json({ data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (e) { next(e); }
}

export async function getOne(req: Request, res: Response, next: NextFunction) {
  try {
    const item = await repo.getBySlug(req.params.slug);
    if (!item) throw new HttpError(404, 'NOT_FOUND', 'Portfolio item not found');
    if (item.status !== 'published' && !(req.user?.role === 'owner' || req.user?.role === 'admin')) {
      throw new HttpError(404, 'NOT_FOUND', 'Portfolio item not found');
    }
    res.json({ data: item });
  } catch (e) { next(e); }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = portfolioCreateSchema.parse(req.body);
    const item = await repo.create(data, req.user!.id);
    res.status(201).json({ data: item });
  } catch (e) { next(e); }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const data = portfolioUpdateSchema.parse(req.body);
    const item = await repo.update(req.params.id, data);
    if (!item) throw new HttpError(404, 'NOT_FOUND', 'Portfolio item not found');
    res.json({ data: item });
  } catch (e) { next(e); }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await repo.remove(req.params.id);
    res.status(204).send();
  } catch (e) { next(e); }
}