import express from 'express';
import { marked } from 'marked';
import hljs from 'highlight.js';

import { ensureAuthenticated } from '../middleware/auth.js';
import { blogsDB, usersDB } from '../utils/jsonDB.js';
import { createUniqueSlug } from '../utils/slug.js';

const router = express.Router();

marked.setOptions({
  highlight(code, lang) {
    if (lang && hljs.getLanguage(lang)) {
      return hljs.highlight(code, { language: lang }).value;
    }
    return hljs.highlightAuto(code).value;
  },
});

function createSlugger() {
  const seen = new Map();
  return {
    slug(value = '') {
      const base = value
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || 'section';
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      return count ? `${base}-${count}` : base;
    },
  };
}

function buildToc(markdown) {
  const slugger = createSlugger();
  return markdown
    .split('\n')
    .map((line) => {
      const match = /^(#{2,3})\s+(.*)/.exec(line);
      if (!match) return null;
      const level = match[1].length;
      const text = match[2].trim();
      return { text, id: slugger.slug(text), level };
    })
    .filter(Boolean);
}

async function findUserById(id) {
  return usersDB.findBy((user) => user.id === id);
}

router.get('/edit/:id', ensureAuthenticated, async (req, res) => {
  const blog = await blogsDB.findById(req.params.id);
  if (!blog || blog.authorId !== req.user.id) {
    req.flash('error', 'Blog not found.');
    return res.redirect('/dashboard');
  }

  res.render('blog/edit', {
    title: `Edit ${blog.title}`,
    blog,
  });
});

router.post('/edit/:id', ensureAuthenticated, async (req, res) => {
  const blog = await blogsDB.findById(req.params.id);
  if (!blog || blog.authorId !== req.user.id) {
    req.flash('error', 'Blog not found.');
    return res.redirect('/dashboard');
  }

  const { title, content, tags, action } = req.body;

  if (action === 'delete') {
    await blogsDB.delete(blog.id);
    const user = await findUserById(req.user.id);
    if (user) {
      user.blogs = (user.blogs || []).filter((id) => id !== blog.id);
      await usersDB.update(user.id, { blogs: user.blogs });
    }
    req.flash('success', 'Blog deleted.');
    return res.redirect('/dashboard');
  }

  const updates = {
    title: title || blog.title,
    content: content || blog.content,
    tags: tags
      ? tags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean)
      : blog.tags,
  };

  if (title && title !== blog.title) {
    updates.slug = await createUniqueSlug(title);
  }

  if (action === 'publish') {
    updates.status = 'published';
  } else {
    updates.status = 'draft';
  }

  await blogsDB.update(blog.id, updates);
  req.flash('success', 'Blog updated.');
  res.redirect('/dashboard');
});

router.get('/:slug', async (req, res) => {
  const blog = await blogsDB.findBy((b) => b.slug === req.params.slug);
  if (!blog) {
    return res.status(404).render('404', { title: 'Blog not found' });
  }

  const isOwner =
    req.user && req.user.id === blog.authorId && blog.status !== 'published';

  if (blog.status !== 'published' && !isOwner) {
    return res.status(404).render('404', { title: 'Blog not found' });
  }

  const author = await findUserById(blog.authorId);
  const html = marked.parse(blog.content || '');
  const toc = buildToc(blog.content || '');

  res.render('blog/view', {
    title: blog.title,
    blog,
    author,
    html,
    toc,
    isOwner,
  });
});

export default router;

