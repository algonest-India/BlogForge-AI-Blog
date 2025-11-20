import express from 'express';
import { v4 as uuid } from 'uuid';

import { ensureAuthenticated } from '../middleware/auth.js';
import { generateBlog, generateImage } from '../utils/aiGenerator.js';
import { blogsDB, usersDB } from '../utils/jsonDB.js';
import { createUniqueSlug } from '../utils/slug.js';

const router = express.Router();

router.get('/', ensureAuthenticated, (req, res) => {
  res.render('generate', {
    title: 'Generate new post',
  });
});

router.post('/', ensureAuthenticated, async (req, res) => {
  const { topic, tone, length, keywords, withImage } = req.body;

  if (!topic || !tone || !length) {
    req.flash('error', 'Topic, tone, and length are required.');
    return res.redirect('/generate');
  }

  try {
    const aiResult = await generateBlog({
      topic,
      tone,
      length,
      keywords,
    });

    const slug = await createUniqueSlug(aiResult.slug);
    let imageUrl = null;

    if (withImage === 'on') {
      imageUrl = await generateImage(aiResult.title);
    }

    const blog = {
      id: uuid(),
      title: aiResult.title,
      slug,
      content: aiResult.content,
      imageUrl,
      authorId: req.user.id,
      status: 'draft',
      tags: keywords
        ? keywords
            .split(',')
            .map((tag) => tag.trim())
            .filter(Boolean)
        : [],
      createdAt: new Date().toISOString(),
    };

    await blogsDB.create(blog);

    const user = await usersDB.findBy((u) => u.id === req.user.id);
    if (user) {
      user.blogs = user.blogs || [];
      user.blogs.push(blog.id);
      await usersDB.update(user.id, { blogs: user.blogs });
    }

    req.flash('success', 'Draft generated successfully!');
    res.redirect('/dashboard');
  } catch (error) {
    console.error(error);
    req.flash(
      'error',
      error.message || 'Failed to generate blog. Please try again.'
    );
    res.redirect('/generate');
  }
});

export default router;

