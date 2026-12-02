import { Router } from 'express';
import * as c from '../controllers/portfolioController';
import { requireAuth, requireRole } from '../middlewares/auth';

const r = Router();
r.get('/', c.list);
r.get('/:slug', c.getOne);
r.post('/', requireAuth, requireRole('owner','admin'), c.create);
r.patch('/:id', requireAuth, requireRole('owner','admin'), c.update);
r.delete('/:id', requireAuth, requireRole('owner','admin'), c.remove);
export default r;