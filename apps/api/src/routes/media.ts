import { Router } from 'express';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { query } from '../lib/db';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { requireAuth, requireRole } from '../middlewares/auth';
import { HttpError } from '../middlewares/errorHandler';

const r = Router();
const s3 = new S3Client({ region: 'auto', endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`, credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID!, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY! } });

r.post('/presign', requireAuth, requireRole('owner','admin'), async (req, res, next) => {
  try {
    const { filename, contentType } = req.body;
    if (!filename || !contentType) throw new HttpError(400, 'VALIDATION_ERROR', 'filename and contentType required');
    const key = `uploads/${Date.now()}-${filename}`;
    const url = await getSignedUrl(s3, new PutObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key, ContentType: contentType }), { expiresIn: 300 });
    res.json({ uploadUrl: url, key, publicUrl: `${process.env.R2_PUBLIC_BASE_URL}/${key}` });
  } catch (e) { next(e); }
});

r.delete('/:id', requireAuth, requireRole('owner','admin'), async (req, res, next) => {
  try {
    const rows = await query<any>('SELECT file_key FROM media WHERE id=$1', [req.params.id]);
    const key = rows[0]?.file_key;
    if (key) await s3.send(new DeleteObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key }));
    await query('DELETE FROM media WHERE id=$1', [req.params.id]);
    res.status(204).send();
  } catch (e) { next(e); }
});

export default r;