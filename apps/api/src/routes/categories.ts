import { Router } from 'express';
import { query } from '../lib/db';
import { requireAuth, requireRole } from '../middlewares/auth';

const r = Router();
r.get('/', async (_req, res, next) => {
  try {
    const rows = await query<any>('SELECT * FROM categories ORDER BY sort_order, name_id');
    res.json({ data: rows });
  } catch (e) { next(e); }
});
r.post('/', requireAuth, requireRole('owner','admin'), async (req, res, next) => {
  try {
    const { slug, name_id, name_en, sort_order } = req.body;
    const rows = await query<any>('INSERT INTO categories (slug,name_id,name_en,sort_order) VALUES ($1,$2,$3,$4) RETURNING *', [slug, name_id, name_en, sort_order ?? 0]);
    res.status(201).json({ data: rows[0] });
  } catch (e) { next(e); }
});
r.patch('/:id', requireAuth, requireRole('owner','admin'), async (req, res, next) => {
  try {
    const { name_id, name_en, sort_order } = req.body;
    const rows = await query<any>('UPDATE categories SET name_id=COALESCE($1,name_id), name_en=COALESCE($2,name_en), sort_order=COALESCE($3,sort_order) WHERE id=$4 RETURNING *', [name_id, name_en, sort_order, req.params.id]);
    res.json({ data: rows[0] });
  } catch (e) { next(e); }
});
r.delete('/:id', requireAuth, requireRole('owner','admin'), async (req, res, next) => {
  try {
    await query('DELETE FROM categories WHERE id=$1', [req.params.id]);
    res.status(204).send();
  } catch (e) { next(e); }
});
export default r;