# Pannipitiya Team — Christmas Visitor Experience & Review Website

A Christmas-themed visitor feedback and review web application built with **SvelteKit**, **Svelte 5**, **TypeScript**, **Tailwind CSS**, and **Firebase** (Realtime Database + Authentication), configured for deployment on the **Vercel Free Plan**.

---

## 1. Installation Instructions

```bash
npm install
```

---

## 2. Environment Variable Configuration

Copy `.env.example` to `.env` and fill in your Firebase values:

| Variable | Where to find it |
| --- | --- |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Project settings → Service accounts → Generate new private key (JSON file) |
| `FIREBASE_DATABASE_URL` | Realtime Database → Data tab (URL at the top) |
| `FIREBASE_WEB_API_KEY` | Project settings → General → Web API Key |
| `ADMIN_EMAILS` | Emails allowed into `/admin`, comma-separated |

> **Security Note:** The private key gives full access to the project. Never commit it.

---

## 3. Realtime Database Setup

1. In the Firebase console, create a **Realtime Database**.
2. Open the **Rules** tab, paste the contents of [`database.rules.json`](database.rules.json) and publish. This blocks all direct browser access; only the server reads and writes.

Data is stored under `/visitor_reviews` and `/event_settings`. Both are created automatically. Photos are not collected.

---

## 4. Authentication Setup

1. **Authentication → Sign-in method**: enable **Email/Password**.

---

## 5. Admin Account Setup

1. **Authentication → Users → Add user**: enter the admin email and a strong password.
2. Add that email to `ADMIN_EMAILS`.
3. Sign in at `/admin/login`.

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

- **Firebase Spark (free) Plan:**
  - 1 GB Realtime Database storage, 10 GB downloads per month.
  - 100 simultaneous database connections.
