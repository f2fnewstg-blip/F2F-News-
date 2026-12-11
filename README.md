# F2F News Channel

Production-ready Telugu digital news portal built with Next.js (App Router), TypeScript, Tailwind CSS, Prisma, PostgreSQL, and Auth.js.

## Stack

- Next.js 16 + React 19
- PostgreSQL + Prisma ORM
- Auth.js (NextAuth v5) credentials auth for admin CMS
- Cloudinary (optional) for media uploads
- TipTap rich text editor

## Quick start

### 1. Install

```bash
npm install
```

### 2. Environment

Copy `.env.example` to `.env` and adjust values.

### 3. Database

**Option A – Embedded local PostgreSQL (no Docker/system install):**

```bash
npm run db:local
```

Keep that terminal open, then in another terminal:

```bash
npm run db:push
npm run db:seed
```

**Option B – Docker Compose:**

```bash
docker compose up -d
npm run db:push
npm run db:seed
```

**Option C – Your own PostgreSQL:** set `DATABASE_URL` in `.env`, then push + seed.

### 4. Run

```bash
npm run dev
```

- Public site: http://localhost:3000
- Admin login: http://localhost:3000/admin/login

Default seed admin (change immediately in production):

- Email: `admin@f2fnews.com`
- Password: `ChangeMe123!`

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run db:local` | Start embedded PostgreSQL |
| `npm run db:push` | Sync Prisma schema |
| `npm run db:seed` | Seed categories, settings, sample news |
| `npm run db:studio` | Open Prisma Studio |

## Cloudinary

If `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` are set, admin uploads go to Cloudinary. Otherwise files are stored under `public/uploads`.

## Notes

- Placeholder About / legal / contact content is editable from Admin → Settings.
- Live TV: enable under Admin → Settings (YouTube live/video URL) — public page at `/live`.
- Ad banners: Admin → Ad Banners (home, sidebar, article, footer slots).
- CMS users: Admin → Users (ADMIN / EDITOR / AUTHOR).
- RSS feed: `/rss.xml`. Tags: `/tag/[slug]`. Authors: `/author/[id]`.
- Do not invent audience metrics or awards for advertising pages.
- Brand logo files live in `public/images/`.
