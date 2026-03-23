<div align="center">

# 🚀 Hackathon Skeleton

**The fastest way to start a secure, production-ready Next.js app.**  
Auth · Database · API Routes · Middleware — all wired up, security-hardened, and ready to hack on.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![NextAuth](https://img.shields.io/badge/NextAuth.js-v5-purple)](https://authjs.dev)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma)](https://prisma.io)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-blue?logo=postgresql&logoColor=white)](https://postgresql.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://typescriptlang.org)

</div>

---

## ✨ What's Included

| Feature | Status | Details |
|---------|--------|---------|
| Email + Password auth | ✅ | Bcrypt hashed, salt rounds = 12 |
| Google OAuth | ✅ | One-click setup via Google Cloud |
| JWT sessions | ✅ | Stateless, edge-compatible |
| Protected routes | ✅ | Middleware + server-side double guard |
| Prisma ORM + PostgreSQL | ✅ | Schema ready, Neon.tech compatible |
| Rate limiting | ✅ | Register (5/15min), Login (10/15min) |
| Security headers | ✅ | X-Frame-Options, HSTS, nosniff, etc. |
| Input validation | ✅ | Centralized, bcrypt-length-aware |
| Anti-enumeration | ✅ | Constant-time login & register |
| IDOR protection | ✅ | All DB writes scoped to JWT user ID |

---

## 🏗️ Project Structure

```
├── lib/
│   ├── auth.ts          # NextAuth config (Google + Credentials)
│   ├── db.ts            # Prisma client singleton
│   ├── hash.ts          # bcrypt password helpers
│   ├── rate-limit.ts    # In-memory rate limiter
│   ├── validate.ts      # Input validation helpers
│   ├── api.ts           # Typed fetch wrapper for API calls
│   └── toast.tsx        # Minimal toast notification system
│
├── src/app/
│   ├── page.tsx                        # Landing page
│   ├── login/page.tsx                  # Login form (credentials + Google)
│   ├── register/page.tsx               # Registration form
│   ├── dashboard/page.tsx              # Protected dashboard
│   └── api/
│       ├── auth/[...nextauth]/route.ts # NextAuth handler
│       ├── auth/register/route.ts      # POST /api/auth/register
│       ├── profile/route.ts            # GET + PATCH /api/profile
│       └── protected/route.ts          # Template for protected routes
│
├── prisma/schema.prisma  # Database schema
├── middleware.ts          # Route protection + security headers
└── next.config.ts         # Next.js config
```

---

## ⚡ Quick Start

> **First time?** Follow the detailed [SETUP.md](./SETUP.md) guide — it walks you through every credential step by step.
### 1. Clone & install

```bash
git clone https://github.com/GKSHRIRAM/hackathon-skeleton
cd hackathon-skeleton
npm install          # Prisma Client is auto-generated via postinstall
```

### 2. Set up environment variables

```bash
# Windows (PowerShell)
copy .env.local.example .env.local
copy .env.example .env

# Mac / Linux
cp .env.local.example .env.local
cp .env.example .env
```

Edit **both** `.env.local` and `.env`:

```env
# PostgreSQL — use Neon.tech for a free cloud database
DATABASE_URL="postgresql://user:password@host:5432/dbname"
```

Generate a `NEXTAUTH_SECRET` (pick one):

```bash
# PowerShell (Windows)
[Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))

# Mac / Linux
openssl rand -base64 32

# Node.js (any OS)
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

> **Note:** Prisma CLI reads `.env` (not `.env.local`), so `DATABASE_URL` must be in `.env` for `db:push` to work.

### 3. Set up the database

```bash
npm run db:push      # Push schema to your database
npm run db:studio    # (Optional) Open Prisma Studio to browse data
```

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) → you're live. 🎉

---

## 🗄️ Database Setup

This project uses **PostgreSQL** via Prisma. For a free cloud database during hackathons:

1. Go to [neon.tech](https://neon.tech) → create a free project
2. Copy the connection string into `DATABASE_URL` in `.env.local`
3. Run `npm run db:push`

The schema includes the full NextAuth adapter tables (`Account`, `Session`, `VerificationToken`) plus a `User` model you can extend.

---

## 🔐 Google OAuth Setup (Optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials
2. Create an **OAuth 2.0 Client ID** (Web application)
3. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
4. Copy the Client ID and Secret into `.env.local`

---

## 🛠️ Adding Your Features

### Add a new protected API route

Copy `src/app/api/protected/route.ts` and rename the folder. The auth guard is already there:

```typescript
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  // your logic here
}
```

### Extend the User model

Edit `prisma/schema.prisma`, add your fields to the `User` model, then run:

```bash
npm run db:push
```

### Call an API route from the frontend

Use the built-in typed fetch wrapper:

```typescript
import { apiFetch } from "@/lib/api";

const data = await apiFetch<{ user: User }>("/api/profile");
```

---

## 🔒 Security Features

This skeleton was security-audited. Here's what's already protected:

| Attack | Mitigation |
|--------|-----------|
| Brute force | Rate limiting on login (10/15min) and register (5/15min) |
| Timing attacks | Constant-time bcrypt on login even for missing users |
| Email enumeration | Identical response shape for existing/new user registration |
| Password leaks | Explicit `select` on every Prisma query — password hash never returned |
| IDOR | All DB writes use `userId` from JWT, never from request body |
| Mass assignment | Only validated, explicitly-named fields are written to DB |
| XSS | React escapes all output; no `dangerouslySetInnerHTML` |
| Clickjacking | `X-Frame-Options: DENY` header |
| MIME sniffing | `X-Content-Type-Options: nosniff` header |
| SSL stripping | HSTS header auto-enabled in production |
| bcrypt DoS | Password length capped at 72 chars before hashing |
| Memory exhaustion | Rate limiter map capped at 10,000 entries |

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Next.js 16](https://nextjs.org) (App Router) |
| Auth | [NextAuth.js v5](https://authjs.dev) |
| Database ORM | [Prisma 5](https://prisma.io) |
| Database | PostgreSQL |
| Styling | Plain CSS (globals.css) |
| Language | TypeScript 5 |
| Password hashing | bcryptjs (salt rounds: 12) |

---

## 📜 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run db:push      # Push Prisma schema to database
npm run db:studio    # Open Prisma Studio (database browser)
npm run db:generate  # Regenerate Prisma client
```

---

## 🚢 Deploying to Vercel

```bash
npm i -g vercel
vercel
```

Set your environment variables in the Vercel dashboard (same as `.env.local`). Update `NEXTAUTH_URL` to your production domain.

---

## 📄 License

MIT — use this for anything, hack away!

---

<div align="center">
  Built with ❤️ for hackathons by <a href="https://github.com/GKSHRIRAM">GKSHRIRAM</a>
</div>
