import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import flash from 'connect-flash';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { attachUser } from './middleware/auth.js';

import homeRouter from './routes/home.js';
import authRouter from './routes/auth.js';
import dashboardRouter from './routes/dashboard.js';
import generateRouter from './routes/generate.js';
import blogRouter from './routes/blog.js';
import apiRouter from './routes/api.js';

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = process.env.PORT || 5000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'blogforge-secret',
    resave: false,
    saveUninitialized: false,
  })
);

app.use(flash());
app.use(attachUser);

app.use((req, res, next) => {
  res.locals.messages = {
    success: req.flash('success'),
    error: req.flash('error'),
  };
  next();
});

const publicPath = path.join(__dirname, '..', 'public');
app.use(express.static(publicPath));
app.use('/public', express.static(publicPath));

app.locals.siteName = 'BlogForge AI';

app.use('/', homeRouter);
app.use('/auth', authRouter);
app.use('/dashboard', dashboardRouter);
app.use('/generate', generateRouter);
app.use('/blog', blogRouter);
app.use('/api', apiRouter);

app.use((req, res) => {
  res.status(404).render('404', { title: 'Page not found' });
});

app.use((error, req, res, next) => {
  console.error(error);
  if (req.accepts('json')) {
    return res.status(500).json({ message: 'Server error' });
  }
  return res.status(500).render('500', { title: 'Server error' });
});

app.listen(PORT, () => {
  console.log(`BlogForge AI running on port ${PORT}`);
});

