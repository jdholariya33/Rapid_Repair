import { Router } from 'express';
import { prisma } from '../lib/prisma';

export const guidesRouter = Router();

// GET /api/guides
guidesRouter.get('/', async (req, res, next) => {
  try {
    const { category } = req.query;
    const guides = await prisma.selfHelpGuide.findMany({
      where: category ? { category: category as any } : {},
      orderBy: { viewCount: 'desc' },
      select: { id: true, title: true, slug: true, category: true, difficulty: true, toolsNeeded: true, viewCount: true },
    });
    res.json({ guides });
  } catch (err) { next(err); }
});

// GET /api/guides/:slug
guidesRouter.get('/:slug', async (req, res, next) => {
  try {
    const guide = await prisma.selfHelpGuide.findUnique({ where: { slug: req.params.slug } });
    if (!guide) { res.status(404).json({ error: 'Guide not found' }); return; }
    await prisma.selfHelpGuide.update({ where: { id: guide.id }, data: { viewCount: { increment: 1 } } });
    res.json({ guide });
  } catch (err) { next(err); }
});
