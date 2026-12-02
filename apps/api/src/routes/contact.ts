import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { query } from '../lib/db';
import { requireAuth, requireRole } from '../middlewares/auth';

const r = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 5 });

r.post('/', limiter, async (req, res, next) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'name, email, message required' } });
    const rows = await query<any>('INSERT INTO contacts (name,email,message) VALUES ($1,$2,$3) RETURNING id,created_at', [name, email, message]);
    res.status(201).json({ data: rows[0] });
  } catch (e) { next(e); }
});
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function pageQuery(query: { page?: unknown; limit?: unknown }) {
  const page = Math.max(1, Number.parseInt(String(query.page ?? '1'), 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(String(query.limit ?? '10'), 10) || 10));
  return { page, limit, offset: (page - 1) * limit };
}

function cleanContact(body: { name?: unknown; email?: unknown; message?: unknown }) {
  const name = String(body?.name ?? '').trim();
  const email = String(body?.email ?? '').trim();
  const message = String(body?.message ?? '').trim();
  if (!name || name.length > 200) return null;
  if (email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (message.length < 2 || message.length > 5000) return null;
  return { name, email, message };
}

r.get('/', requireAuth, requireRole('owner','admin'), async (req, res, next) => {
  try {
    const { page, limit, offset } = pageQuery(req.query);
    const countRows = await query<{ count: string }>('SELECT COUNT(*)::text AS count FROM contacts');
    const total = Number(countRows[0]?.count || 0);
    const rows = await query(
      'SELECT id, name, email, message, read, created_at FROM contacts ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      [limit, offset],
    );
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
    res.json({ data: rows, meta: { page, limit, total, totalPages } });
  } catch (e) { next(e); }
});
r.patch('/:id', requireAuth, requireRole('owner','admin'), async (req, res, next) => {
  try {
    const id = String(req.params.id || '');
    if (!UUID.test(id)) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'invalid id' } });
    const fields = cleanContact(req.body || {});
    if (!fields) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'name, email, message required' } });
    const rows = await query(
      'UPDATE contacts SET name=$1, email=$2, message=$3 WHERE id=$4 RETURNING id, name, email, message, read, created_at',
      [fields.name, fields.email, fields.message, id],
    );
    if (!rows[0]) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Contact not found' } });
    res.json({ data: rows[0] });
  } catch (e) { next(e); }
});
r.patch('/:id/read', requireAuth, requireRole('owner','admin'), async (req, res, next) => {
  try {
    await query('UPDATE contacts SET read=true WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});
export default r;