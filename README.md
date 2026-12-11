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

Default seed staff (change immediately in production; override via `.env`):

- Owner: `owner@f2fnews.com` / `Owner@F2F2026!`
- Manager: `manager@f2fnews.com` / `Manager@F2F2026!`
- Employee: `employee@f2fnews.com` / `Employee@F2F2026!`

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run db:local` | Start embedded PostgreSQL |
| `npm run db:push` | Sync Prisma schema |
| `npm run db:seed` | Seed categories, settings, starter news, Live TV |
| `npm run db:import-youtube` | Import public videos from the F2F YouTube channel |
| `npm run db:studio` | Open Prisma Studio |

## Cloudinary

If `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` are set, admin uploads go to Cloudinary. Otherwise files are stored under `public/uploads`.

## Notes

- About / legal / contact / SEO content is editable from Admin → Settings.
- Live TV: Admin → Settings (channel URL or live video URL) — public page at `/live`.
- Social links: set Facebook / Instagram / X in Settings; YouTube is pre-wired to the F2F channel.
- Ad banners: Admin → Ad Banners (home, sidebar, article, footer slots).
- CMS users: Admin → Users (Owner / Manager / Employee).
- Newsletter + advertising enquiry forms save to the database (view under Admin → Inquiries).
- SEO: page metadata, `/sitemap.xml`, `/news-sitemap.xml`, `/robots.txt`, `/rss.xml`.
- RSS feed: `/rss.xml`. Tags: `/tag/[slug]`. Authors: `/author/[id]`.
- Do not invent audience metrics or awards for advertising pages.
- Brand logo files live in `public/images/`.
- Set `NEXT_PUBLIC_SITE_URL` to the production domain before deploy.
