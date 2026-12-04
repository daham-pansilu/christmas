# Pannipitiya Team — Christmas Visitor Experience & Review Website

A production-ready, Christmas-themed visitor feedback and review web application built with **SvelteKit**, **Svelte 5**, **TypeScript**, **Tailwind CSS**, and **Supabase** (PostgreSQL + Private Storage + Auth), configured for deployment on the **Vercel Free Plan**.

---

## 1. Installation Instructions

```bash
npm install
```

---

## 2. Environment Variable Configuration

Copy `.env.example` to `.env` in the project root and fill in your Supabase project credentials:

```env
PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-or-anon-key

SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_PUBLISHABLE_KEY=your-publishable-or-anon-key
SUPABASE_SECRET_KEY=your-service-role-or-secret-key
SUPABASE_JWKS_URL=https://your-project-ref.supabase.co/auth/v1/.well-known/jwks.json
```

> **Security Note:** Never expose `SUPABASE_SECRET_KEY` to the browser. All privileged database and storage operations run strictly on the server.

---

## 3. Supabase SQL Setup

1. Open your Supabase project dashboard and navigate to **SQL Editor**.
2. Copy the contents of [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) and run it.
3. This creates:
   - `public.event_settings` (One-Day Event Mode toggle & closed message)
   - `public.visitor_reviews` (Visitor ratings, messages, suggestions)
   - `public.review_images` (Metadata & storage paths for uploaded photos)
   - Indexes and **Row Level Security (RLS)** policies so public visitors can only submit reviews when the event is open, and only authenticated admins can read/delete records.

---

## 4. Supabase Storage Setup

The SQL migration automatically creates a **private** storage bucket named `review-photos` (3 MB file size limit, `image/jpeg`, `image/png`, `image/webp` allowed) along with RLS policies restricting read/delete access to authenticated admins.

Verify in **Supabase Dashboard → Storage** that the `review-photos` bucket exists and is set to **Private**.

---

## 5. Admin Account Setup

There is **no public admin registration page** for security.

To create an administrator account:
1. Go to **Supabase Dashboard → Authentication → Users**.
2. Click **Add User → Create New User**.
3. Enter the admin email and a strong password.
4. Sign in at `/admin/login`.

---

## 6. Local Development Instructions

```bash
npm run dev
```

- Visitor Homepage & Review Form: `http://localhost:5173/`
- Admin Login: `http://localhost:5173/admin/login`
- Admin Dashboard: `http://localhost:5173/admin`

To type-check and build locally:

```bash
npm run check
npm run build
```

---

## 7. Vercel Deployment Instructions

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the project in **Vercel** (Free Hobby Plan).
3. Framework Preset: **SvelteKit** (uses `@sveltejs/adapter-vercel` configured in `vite.config.ts`).
4. Add all environment variables from `.env.example` in **Vercel Project Settings → Environment Variables**.
5. Deploy.

---

## 8. Free-Tier Usage Limitations

- **Vercel Free Plan (Hobby):**
  - Serverless function execution timeout: 10 seconds.
  - Request body size limit: 4.5 MB per request (individual photos are capped at 3 MB; if uploading 5 large photos at once on a slow connection, consider uploading 1–2 MB compressed photos).
- **Supabase Free Plan:**
  - 500 MB PostgreSQL database storage.
  - 1 GB Supabase Storage (plenty for ~20–100 visitors).
  - Projects pause after 7 days of inactivity.
