# JEE Mains Prep Pro

Full-stack JEE Main preparation web application built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **KaTeX**, and **PostgreSQL / SQLite**.

## Features

- **Authentication & Persistent Database**: Secure `scrypt` password hashing + HMAC-SHA256 HTTP-only cookie sessions. Supports **PostgreSQL** (`DATABASE_URL` / `POSTGRES_URL` for Neon, Supabase, Prisma Postgres) and local **SQLite** (`node:sqlite`).
- **Custom Practice Studio (`/practice`)**: Customize subjects (Physics, Chemistry, Mathematics), chapters, difficulty (`Easy`, `Medium`, `Hard`), question format (`MCQ`, `NUMERICAL`), question count, optional timer, marking scheme, and smart filters (bookmarked/unattempted). Instant answer verification with formula hints & KaTeX step-by-step solutions.
- **NTA-Style Mock Test Simulator (`/mock-test`)**: Presets (Full 75Q, Mini 30Q, Subject Drills) or 100% custom mock tests with live countdown timer, auto-submit, subject section tabs, color-coded NTA question palette, review flags, and post-submission analytics + solutions.
- **Reports & Deep Analytics (`/reports`)**: Multi-filter history (Mode, Subject, Difficulty, Status, Date range, Search), score trend chart, subject-wise mastery, difficulty breakdown, chapter-wise strength/weakness table, and full solution review for every past session.
- **173 Official PYQ Papers & Question Bank (`/archive`)**: All 173 JEE Main & AIEEE PDF papers (2002–2025) from [the source Gist](https://gist.github.com/Alimammiya/d4279f7660aa6eca1fc873d81a4fdeaf) with inline Drive preview, notes links, interactive question bank, bookmarks, and a custom question creator.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000/login` and sign in with the 1-click Demo Aspirant account (`aspirant@jeeprep.in` / `jee2026`) or create a new account.

## Vercel Deployment

1. Set `AUTH_SECRET` in Vercel project environment variables.
2. Attach a PostgreSQL database (such as **Neon Postgres** or **Supabase** via Vercel Marketplace) so `DATABASE_URL` / `POSTGRES_URL` is configured for persistent cloud storage.
