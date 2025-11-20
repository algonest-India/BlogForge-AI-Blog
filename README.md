# BlogForge AI

BlogForge AI is a production-ready, full-stack Node.js app that generates Markdown blogs and optional hero images using OpenAI GPT-4o-mini and DALL·E 3. It stores data in JSON via lowdb, renders pages with Express + EJS, and features a Quill-powered editor for polishing drafts before publishing.

## Features

- 🔐 Session-based auth with bcrypt password hashing
- 🧠 AI blog + image generation (GPT-4o-mini & DALL·E 3)
- 📝 Rich text editing via Quill with Markdown conversion
- 📰 Markdown rendering using marked + highlight.js
- 💾 JSON storage (lowdb) — no database required
- 📦 Ready for Render/Railway deployment

## Getting Started

```bash
npm install
cp .env.example .env
# add OPENAI_API_KEY + SESSION_SECRET
npm run dev
```

Visit `http://localhost:5000`.

## Environment

```
OPENAI_API_KEY=sk-xxxx
SESSION_SECRET=super-secret
PORT=5000
```

## Scripts

- `npm run dev` – start in watch mode with nodemon
- `npm start` – production start
- `npm run seed` – optional sample users/blogs

## Deployment Notes

- App binds to `process.env.PORT`
- No persistent filesystem assumptions beyond `/storage`
- Set `SESSION_SECRET` and `OPENAI_API_KEY` in Render/Railway dashboard

## Storage Schema

- `storage/users.json`: `{ id, username, passwordHash, blogs: [] }`
- `storage/blogs.json`: `{ id, title, slug, content, imageUrl, authorId, status, tags, createdAt }`

## API

`POST /api/generate` with `{ topic, tone, length, withImage }` → `{ title, content, imageUrl }`

## Capstone Project Brief

Use BlogForge AI as your end-of-term, full-stack capstone. Follow these checkpoints:

1. **Project Setup (Week 1)**  
   - Fork/clone this repo, switch to Node 18+.  
   - Review architecture (Express routes, lowdb storage, views/public assets).  
   - Configure `.env` with dummy secrets; confirm `npm run dev` works.

2. **Core Features (Week 2-3)**  
   - Rebuild authentication (register/login/logout, bcrypt hashing, session middleware).  
   - Implement AI generation flow (`/generate` + `/api/generate`) using OpenAI API mocks if keys unavailable.  
   - Persist blogs/users in JSON and expose dashboard listings with CRUD actions.

3. **Experience Polish (Week 4)**  
   - Customize EJS layouts with your own branding, typography, and color system.  
   - Enhance Quill editor UX (toolbar tweaks, autosave, validation).  
   - Improve blog rendering (TOC styling, code highlighting themes, responsive hero images).

4. **Deployment & Documentation (Week 5)**  
   - Deploy to Render or Railway using `npm start`/`Procfile`.  
   - Seed sample data in production and verify AI endpoints.  
   - Write a short case study: goals, tech choices, key challenges, screenshots, and future work.

5. **Stretch Goals (optional)**  
   - Team roles/permissions, scheduled publishing, RSS feed, or template marketplace.  
   - Integrate analytics or queue-based generation for long-running jobs.

Instructors can grade across: architecture comprehension, feature parity, UX polish, deployment readiness, and reflection quality.

## License

MIT © BlogForge AI

