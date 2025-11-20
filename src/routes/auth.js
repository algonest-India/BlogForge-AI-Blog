import express from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';

import { usersDB } from '../utils/jsonDB.js';
import { redirectIfAuthenticated } from '../middleware/auth.js';

const router = express.Router();

router.get('/register', redirectIfAuthenticated, (req, res) => {
  res.render('auth/register', { title: 'Create account' });
});

router.post('/register', redirectIfAuthenticated, async (req, res) => {
  const username = req.body.username?.trim();
  const password = req.body.password;
  if (!username || !password) {
    req.flash('error', 'Username and password are required.');
    return res.redirect('/auth/register');
  }

  const existing = await usersDB.findBy(
    (user) => user.username.toLowerCase() === username.toLowerCase()
  );
  if (existing) {
    req.flash('error', 'Username already taken.');
    return res.redirect('/auth/register');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = {
    id: uuid(),
    username,
    passwordHash,
    blogs: [],
  };
  await usersDB.create(user);
  req.flash('success', 'Registration successful. Please log in.');
  res.redirect('/auth/login');
});

router.get('/login', redirectIfAuthenticated, (req, res) => {
  res.render('auth/login', { title: 'Login' });
});

router.post('/login', redirectIfAuthenticated, async (req, res) => {
  const username = req.body.username?.trim();
  const password = req.body.password;
  if (!username || !password) {
    req.flash('error', 'Username and password are required.');
    return res.redirect('/auth/login');
  }

  const user = await usersDB.findBy(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );
  if (!user) {
    req.flash('error', 'Invalid credentials.');
    return res.redirect('/auth/login');
  }

  const passwordMatch = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatch) {
    req.flash('error', 'Invalid credentials.');
    return res.redirect('/auth/login');
  }

  req.session.userId = user.id;
  req.flash('success', `Welcome back, ${user.username}!`);
  res.redirect('/dashboard');
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

export default router;

