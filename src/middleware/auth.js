import { usersDB } from '../utils/jsonDB.js';

export async function attachUser(req, res, next) {
  try {
    if (req.session?.userId) {
      const user = await usersDB.findBy((u) => u.id === req.session.userId);
      if (user) {
        req.user = user;
        res.locals.currentUser = { id: user.id, username: user.username };
      } else {
        req.session.destroy(() => {});
        res.locals.currentUser = null;
      }
    } else {
      res.locals.currentUser = null;
    }
    next();
  } catch (error) {
    next(error);
  }
}

export function ensureAuthenticated(req, res, next) {
  if (!req.session?.userId || !req.user) {
    req.flash('error', 'Please log in to continue.');
    return res.redirect('/auth/login');
  }
  return next();
}

export function redirectIfAuthenticated(req, res, next) {
  if (req.session?.userId) {
    return res.redirect('/dashboard');
  }
  return next();
}

