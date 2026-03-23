# 🛠️ Setup Guide — Step by Step

This guide walks you through **every credential** you need, with screenshots-level detail. Follow it top to bottom and you'll be running in under 10 minutes.

---

## Table of Contents

1. [Clone & Install](#1-clone--install)
2. [Create Environment Files](#2-create-environment-files)
3. [Set Up PostgreSQL Database](#3-set-up-postgresql-database-free)
4. [Generate NEXTAUTH_SECRET](#4-generate-nextauth_secret)
5. [Set Up Google OAuth (Optional)](#5-set-up-google-oauth-optional)
6. [Push Schema & Run](#6-push-schema--run)
7. [Troubleshooting](#7-troubleshooting)

---

## 1. Clone & Install

```bash
git clone https://github.com/GKSHRIRAM/hackathon-skeleton
cd hackathon-skeleton
npm install
```

> `npm install` automatically runs `prisma generate` via the postinstall hook. You don't need to run it manually.

---

## 2. Create Environment Files

You need **two** env files. Here's why:

| File | Read by | Purpose |
|------|---------|---------|
| `.env.local` | Next.js (your app) | All env vars for the running app |
| `.env` | Prisma CLI | `DATABASE_URL` for `db:push`, `db:studio` |

### Create them from the templates:

**Windows (PowerShell):**
```powershell
copy .env.local.example .env.local
copy .env.example .env
```

**Mac / Linux:**
```bash
cp .env.local.example .env.local
cp .env.example .env
```

Now open `.env.local` in your editor — we'll fill in each value below.

---

## 3. Set Up PostgreSQL Database (Free)

We recommend **Neon.tech** — a free cloud PostgreSQL database. No installation needed.

### Step 3.1 — Create a Neon account

1. Go to **[https://neon.tech](https://neon.tech)**
2. Click **"Sign Up"** — you can use GitHub or Google to sign in
3. You'll land on the Neon dashboard

### Step 3.2 — Create a new project

1. Click **"New Project"**
2. Give it a name (e.g. `hackathon`)
3. Choose a region closest to you
4. Click **"Create Project"**

### Step 3.3 — Copy the connection string

1. After creating the project, you'll see a **"Connection Details"** panel
2. Make sure **"Pooled connection"** is selected (checkbox)
3. Copy the connection string — it looks like this:

```
postgresql://neondb_owner:abc123xyz@ep-cool-name-123456-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
```

### Step 3.4 — Paste it into BOTH env files

**In `.env.local`** — replace line 4:
```env
DATABASE_URL="postgresql://neondb_owner:abc123xyz@ep-cool-name-123456-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require"
```

**In `.env`** — replace the placeholder with the **exact same** URL:
```env
DATABASE_URL="postgresql://neondb_owner:abc123xyz@ep-cool-name-123456-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require"
```

> ⚠️ **Both files must have the same `DATABASE_URL`.** `.env.local` is for your app, `.env` is for the Prisma CLI commands.

---

## 4. Generate NEXTAUTH_SECRET

This is a random string used to encrypt your session tokens. **Never share it or commit it.**

### Pick ONE of these methods:

**Windows (PowerShell) — copy-paste this entire line:**
```powershell
[Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
```
It will output something like: `E9YKY60jkKvi7eXcbkMeTkJPpRt66l2gTygZlQgqTH8=`

**Mac / Linux (Terminal):**
```bash
openssl rand -base64 32
```

**Any OS (Node.js) — if you have Node installed:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**Online generator (if nothing else works):**
Go to → [https://generate-secret.vercel.app/32](https://generate-secret.vercel.app/32) and copy the output.

### Paste it into `.env.local`:

```env
NEXTAUTH_SECRET="E9YKY60jkKvi7eXcbkMeTkJPpRt66l2gTygZlQgqTH8="
```

> Replace the example above with YOUR generated secret. Do not use the example value.

### Leave this as-is:

```env
NEXTAUTH_URL="http://localhost:3000"
```

> When deploying to production (e.g. Vercel), change this to your actual domain like `https://myapp.vercel.app`.

---

## 5. Set Up Google OAuth (Optional)

> **Skip this section** if you only want email+password login. The app works fine without Google OAuth.

### Step 5.1 — Go to Google Cloud Console

1. Go to **[https://console.cloud.google.com](https://console.cloud.google.com)**
2. Sign in with your Google account

### Step 5.2 — Create a project

1. Click the project dropdown at the top of the page (it might say "Select a project")
2. Click **"New Project"**
3. Name it anything (e.g. `Hackathon App`)
4. Click **"Create"**
5. Wait a few seconds, then **select your new project** from the dropdown

### Step 5.3 — Configure the OAuth Consent Screen

1. In the left sidebar, go to **"APIs & Services"** → **"OAuth consent screen"**
2. Click **"Get Started"** or **"Configure"**
3. Fill in:
   - **App name**: Your app name (e.g. `Hackathon App`)
   - **User support email**: Your email
   - **Audience**: Select **External**
4. Click **"Next"** / **"Save and Continue"** through the remaining screens
5. Under **"Test users"**, add your own email address
6. Click **"Save"**

### Step 5.4 — Create OAuth Credentials

1. In the left sidebar, go to **"APIs & Services"** → **"Credentials"**
2. Click **"+ Create Credentials"** → **"OAuth 2.0 Client ID"**
3. Application type: **Web application**
4. Name: anything (e.g. `Hackathon Web Client`)
5. Under **"Authorized redirect URIs"**, click **"+ Add URI"** and enter:

```
http://localhost:3000/api/auth/callback/google
```

> ⚠️ **This URL must be exact.** No trailing slash. No `https`. Exactly as shown above.

6. Click **"Create"**

### Step 5.5 — Copy the credentials

After creating, you'll see a popup with:
- **Client ID** — looks like: `228880782480-xxxx.apps.googleusercontent.com`
- **Client Secret** — looks like: `GOCSPX-xxxxxxxxxxxxxxxxxx`

### Step 5.6 — Paste into `.env.local`

```env
GOOGLE_CLIENT_ID="228880782480-xxxx.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-xxxxxxxxxxxxxxxxxx"
```

> Replace the examples above with YOUR actual values from Google Cloud Console.

---

## 6. Push Schema & Run

### Step 6.1 — Create database tables

```bash
npm run db:push
```

Expected output:
```
Environment variables loaded from .env
Prisma schema loaded from prisma/schema.prisma
Your database is now in sync with your Prisma schema.
```

> If you get "Environment variable not found: DATABASE_URL", you forgot to create the `.env` file. Go back to [Step 3.4](#step-34--paste-it-into-both-env-files).

### Step 6.2 — Start the dev server

```bash
npm run dev
```

### Step 6.3 — Open the app

Go to **[http://localhost:3000](http://localhost:3000)** — you should see the landing page. 🎉

---

## 7. Troubleshooting

### "Environment variable not found: DATABASE_URL"
**Cause:** The Prisma CLI reads `.env`, not `.env.local`.  
**Fix:** Make sure `.env` exists and contains `DATABASE_URL`. See [Step 3.4](#step-34--paste-it-into-both-env-files).

### "The provided database string is invalid. Error parsing connection string: invalid port number"
**Cause:** Your `DATABASE_URL` is still the placeholder `postgresql://USER:PASSWORD@HOST:PORT/DATABASE`.  
**Fix:** Replace it with a real connection string from Neon.tech. See [Step 3](#3-set-up-postgresql-database-free).

### "NEXTAUTH_SECRET is missing or too short"
**Cause:** Your secret is shorter than 32 characters or still says `your-secret-here`.  
**Fix:** Generate a real secret. See [Step 4](#4-generate-nextauth_secret).

### "Access blocked: Authorization Error / Error 401: invalid_client"
**Cause:** Google OAuth Client ID or Secret is wrong, or still set to `your-google-client-id`.  
**Fix:** Get real credentials from Google Cloud Console. See [Step 5](#5-set-up-google-oauth-optional).

### "Error: redirect_uri_mismatch"
**Cause:** The redirect URI in Google Cloud Console doesn't match exactly.  
**Fix:** Go to Google Cloud Console → Credentials → your OAuth client → Authorized redirect URIs. Make sure it's exactly:
```
http://localhost:3000/api/auth/callback/google
```

### "PrismaClientInitializationError" or "PrismaClient is not a constructor"
**Cause:** Prisma Client was never generated.  
**Fix:** Run `npx prisma generate`, then restart the dev server.

---

## ✅ Final Checklist

Before running `npm run dev`, make sure:

- [ ] `.env.local` exists with all 5 variables filled in
- [ ] `.env` exists with `DATABASE_URL` (same as `.env.local`)
- [ ] `DATABASE_URL` is a **real** PostgreSQL URL (not the placeholder)
- [ ] `NEXTAUTH_SECRET` is at least 32 characters (generated, not made up)
- [ ] `npm run db:push` ran successfully
- [ ] (Optional) Google OAuth credentials are real values from Google Cloud Console
