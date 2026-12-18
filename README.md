# Newsify

News portal with an admin panel. Built with Next.js 16 (App Router, Cache Components), Postgres via Drizzle, Vercel Blob for images and Tiptap for the article editor.

- **Public site:** homepage (featured lead + top grid + latest + category blocks), category pages, articles at `/[category]/[slug]`, breaking-news ticker (24h), full-text search, sitemap, robots, OG tags.
- **Admin** (`/admin`): email + password login, posts (draft/published, featured, breaking, cover upload, rich text), categories (CRUD, order, "show on home"), users (create, reset password, delete). There is no public signup.

## Local setup

```bash
npm install
cp .env.example .env.local      # then edit values
docker run -d --name newsify-db -e POSTGRES_PASSWORD=newsify -e POSTGRES_DB=newsify -p 127.0.0.1:5441:5432 postgres:18   # or use a Neon URL
npm run db:push                 # create tables
npm run db:seed                 # first admin (SEED_ADMIN_*) + default categories
npm run db:seed-news            # optional: 59 real news posts, credited (Daily Star summaries + links, Wikinews)
npm run db:seed-demo            # optional: 240 demo posts with photos
npm run dev                     # http://localhost:3000 — admin at /login
```

`npm run check` runs a self-check of the password hashing, slug and HTML-sanitising helpers.

Image upload needs `BLOB_READ_WRITE_TOKEN`. Without it, everything else works and you can paste image URLs instead.

## Deploy to Vercel (free tier)

1. Push this folder to a GitHub repo and import it at vercel.com/new.
2. In the Vercel project, open **Storage**:
   - Add **Neon** (Postgres) from the Marketplace. This sets `DATABASE_URL`.
   - Add **Blob**. This sets `BLOB_READ_WRITE_TOKEN`.
3. Add the env var `NEXT_PUBLIC_SITE_URL=https://your-domain`.
4. Create the tables and seed from your machine, pointing at the Neon URL:
   ```bash
   vercel env pull .env.local     # or paste DATABASE_URL into .env.local
   npm run db:push && npm run db:seed
   ```
5. Redeploy. Log in at `/login` with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`, then change the password under **Users**.

## Notes

- **Region:** `vercel.json` runs functions in Singapore (`sin1`), next to the Neon database (`ap-southeast-1`). If the database moves, change the region too, or every admin page gets slow.
- **Caching:** public pages are cached and tagged `news`. Every admin save calls `updateTag("news")`, so changes show up immediately. Writes made straight to the database (seed scripts, psql) only appear after the cache expires (within about an hour) or after the next admin save or redeploy.
- **Security:** sessions are random tokens stored hashed in Postgres, in an httpOnly cookie. Passwords use scrypt. An account locks for 15 minutes after 5 failed logins. Every admin page and server action calls `requireUser()`. Article HTML is rendered on the server from Tiptap JSON, and `javascript:` URLs are stripped.
- **Timezone:** dates are shown in `SITE_TIMEZONE` (`src/lib/format.ts`, default `Asia/Dhaka`).
- Search `ponytail:` comments for deliberate simplifications and when to upgrade them.
