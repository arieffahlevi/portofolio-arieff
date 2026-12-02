import { Router } from 'express';
import * as c from '../controllers/authController';
import { requireAuth } from '../middlewares/auth';

const r = Router();
r.post('/login', c.login);
r.post('/refresh', c.refresh);
r.post('/logout', c.logout);
r.get('/me', requireAuth, c.me);
export default r;