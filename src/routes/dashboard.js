import express from 'express';
import { ensureAuthenticated } from '../middleware/auth.js';
import { blogsDB } from '../utils/jsonDB.js';

const router = express.Router();

router.get('/', ensureAuthenticated, async (req, res) => {
  const blogs = (await blogsDB.getAll())
    .filter((blog) => blog.authorId === req.user.id)
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
    );

  res.render('dashboard', {
    title: 'Dashboard',
    blogs,
  });
});

export default router;

