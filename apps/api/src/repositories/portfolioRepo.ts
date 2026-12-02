import { query } from '../lib/db';

export async function list(params: { status?: string; category?: string; q?: string; page: number; limit: number }) {
  const { status, category, q, page, limit } = params;
  const offset = (page - 1) * limit;
  const where: string[] = [];
  const vals: any[] = [];
  if (status) { vals.push(status); where.push(`status=$${vals.length}`); }
  if (category) { vals.push(category); where.push(`category_id=$${vals.length}`); }
  if (q) { vals.push(`%${q}%`); where.push(`(title_id ILIKE $${vals.length} OR title_en ILIKE $${vals.length})`); }
  const w = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const rows = await query<any>(`SELECT * FROM portfolio_items ${w} ORDER BY created_at DESC LIMIT $${vals.length+1} OFFSET $${vals.length+2}`, [...vals, limit, offset]);
  const countRows = await query<any>(`SELECT COUNT(*)::int AS c FROM portfolio_items ${w}`, vals);
  return { data: rows, total: countRows[0].c };
}

export async function getBySlug(slug: string) {
  const rows = await query<any>('SELECT * FROM portfolio_items WHERE slug=$1', [slug]);
  return rows[0] || null;
}

export async function getById(id: string) {
  const rows = await query<any>('SELECT * FROM portfolio_items WHERE id=$1', [id]);
  return rows[0] || null;
}

export async function create(data: any, userId: string) {
  const rows = await query<any>(
    `INSERT INTO portfolio_items (slug,title_id,title_en,description_id,description_en,category_id,cover_url,status,published_at,created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
    [data.slug, data.title_id, data.title_en, data.description_id ?? null, data.description_en ?? null, data.category_id ?? null, data.cover_url ?? null, data.status, data.status === 'published' ? new Date() : null, userId]
  );
  return rows[0];
}

export async function update(id: string, data: any) {
  const fields: string[] = [];
  const vals: any[] = [];
  for (const k of ['slug','title_id','title_en','description_id','description_en','category_id','cover_url','status']) {
    if (data[k] !== undefined) { vals.push(data[k]); fields.push(`${k}=$${vals.length}`); }
  }
  if (data.status === 'published') { fields.push('published_at=COALESCE(published_at,NOW())'); }
  if (!fields.length) return getById(id);
  vals.push(id);
  const rows = await query<any>(`UPDATE portfolio_items SET ${fields.join(',')}, updated_at=NOW() WHERE id=$${vals.length} RETURNING *`, vals);
  return rows[0] || null;
}

export async function remove(id: string) {
  await query('DELETE FROM portfolio_items WHERE id=$1', [id]);
}