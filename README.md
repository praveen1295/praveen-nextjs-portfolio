# Praveen Bankhede — Next.js (App Router) + TypeScript + Tailwind CSS Portfolio

A full-stack **Next.js 15 (App Router) + TypeScript + Tailwind CSS + MongoDB + Nodemailer** interview portfolio with Server-Side Rendering (SSR), active navbar route highlighting via `usePathname()`, and a password-protected Admin Dashboard.

## Key Features
- **Next.js App Router Pages**: `/` (About), `/skills`, `/experience`, `/projects`, `/credentials`, `/contact`, and `/admin` with active navigation highlighting.
- **SSR + MongoDB**: Server Components fetch live profile and project data from MongoDB Atlas on each request (`force-dynamic`) with graceful fallback.
- **Full-Stack API Route Handlers (`src/app/api/`)**: Single-project deployment on Vercel—no separate backend server or CORS config required.
- **Admin Dashboard (`/admin`)**: Add/edit/delete projects, edit profile/skills/experience, view messages, and send email replies via Nodemailer.

## Setup & Run Locally
```bash
cp .env.example .env.local
# Fill in MONGO_URI, ADMIN_PASSWORD, ADMIN_TOKEN_SECRET, SMTP_USER, SMTP_PASS
npm install
npm run seed   # Seeds Profile & 7 Projects (including PulseTrack, ProteanPay, Driven)
npm run dev    # Runs on http://localhost:3000
```

## Deploy on Vercel
Import the repo directly in Vercel with **Framework Preset = Next.js** and **Root Directory = `./`**, add your `.env` variables in **Project Settings → Environment Variables**, and click **Deploy**.
