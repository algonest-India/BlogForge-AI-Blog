import express from 'express';
import { blogsDB, usersDB } from '../utils/jsonDB.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const blogs = await blogsDB.getAll();
  const published = blogs
    .filter((blog) => blog.status === 'published')
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
    )
    .slice(0, 6)
    .map((blog) => ({
      ...blog,
      excerpt: blog.content?.split('\n').slice(0, 3).join(' ').slice(0, 180),
    }));

  const authors = await usersDB.getAll();
  const authorMap = Object.fromEntries(
    authors.map((author) => [author.id, author.username])
  );

  res.render('home', {
    title: 'BlogForge AI',
    blogs: published,
    authorMap,
  });
});

export default router;

