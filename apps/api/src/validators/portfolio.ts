import { z } from 'zod';
export const portfolioCreateSchema = z.object({
  slug: z.string().min(1).max(120),
  title_id: z.string().min(1),
  title_en: z.string().min(1),
  description_id: z.string().optional(),
  description_en: z.string().optional(),
  category_id: z.string().uuid().optional().nullable(),
  cover_url: z.string().url().optional().nullable(),
  status: z.enum(['draft','published']).default('draft'),
});
export const portfolioUpdateSchema = portfolioCreateSchema.partial();