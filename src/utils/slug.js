import slugify from 'slugify';
import { blogsDB } from './jsonDB.js';
import { v4 as uuid } from 'uuid';

export async function createUniqueSlug(titleOrSlug) {
  const base =
    slugify(titleOrSlug || '', { lower: true, strict: true }) ||
    uuid();
  const blogs = await blogsDB.getAll();
  let slugCandidate = base;
  let counter = 1;
  while (blogs.some((blog) => blog.slug === slugCandidate)) {
    slugCandidate = `${base}-${counter++}`;
  }
  return slugCandidate;
}

