import { Router } from 'express';
import { query } from '../lib/db';
import { requireAuth, requireRole } from '../middlewares/auth';

const r = Router();
r.get('/', async (_req, res, next) => {
  try {
    const rows = await query<any>('SELECT * FROM profiles LIMIT 1');
    res.json({ data: rows[0] || null });
  } catch (e) { next(e); }
});
r.patch('/', requireAuth, requireRole('owner','admin'), async (req, res, next) => {
  try {
    const { name, bio_id, bio_en, avatar_url, social_links } = req.body;
    const existing = await query<any>('SELECT id FROM profiles LIMIT 1');
    let rows;
    if (existing[0]) {
      rows = await query<any>(
        `UPDATE profiles SET name=COALESCE($1,name), bio_id=COALESCE($2,bio_id), bio_en=COALESCE($3,bio_en), avatar_url=COALESCE($4,avatar_url), social_links=COALESCE($5,social_links), updated_at=NOW() WHERE id=$6 RETURNING *`,
        [name, bio_id, bio_en, avatar_url, social_links ? JSON.stringify(social_links) : null, existing[0].id]
      );
    } else {
      rows = await query<any>(
        `INSERT INTO profiles (name,bio_id,bio_en,avatar_url,social_links) VALUES ($1,$2,$3,$4,$5) RETURNING *`,
        [name ?? null, bio_id ?? null, bio_en ?? null, avatar_url ?? null, social_links ? JSON.stringify(social_links) : null]
      );
    }
    res.json({ data: rows[0] || null });
  } catch (e) { next(e); }
});
export default r;