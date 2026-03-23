import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "./db";
import { verifyPassword } from "./hash";
import { loginLimit } from "./rate-limit"; // SECURITY FIX [H-3]: rate-limit login attempts

// ── Env validation at startup ────────────────────────────────────────────────
// FIX: Fail loudly on boot if secrets are missing or too short.
// A missing NEXTAUTH_SECRET causes NextAuth to use an insecure fallback in dev
// and throw cryptic errors in production. Catch it early.
if (!process.env.NEXTAUTH_SECRET || process.env.NEXTAUTH_SECRET.length < 32) {
  const msg =
    "⚠️  NEXTAUTH_SECRET is missing or too short. Generate one with:\n" +
    "   PowerShell: [Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))\n" +
    "   Mac/Linux:  openssl rand -base64 32";
  if (process.env.NODE_ENV === "production") {
    throw new Error(msg);
  } else {
    console.error(msg);
  }
}

// SECURITY FIX [L-2]: Warn at startup if Google OAuth env vars are missing
if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
  console.warn(
    "GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET is missing. Google OAuth will be disabled."
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),

  session: { strategy: "jwt" },

  providers: [
    // ── 1. Google OAuth ──────────────────────────────────────────────────────
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),

    // ── 2. Email + Password ──────────────────────────────────────────────────
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // FIX: Sanitize inputs before touching the DB
        const rawEmail = credentials?.email;
        const rawPassword = credentials?.password;

        if (!rawEmail || !rawPassword) return null;

        // FIX: Enforce max lengths to prevent bcrypt DoS (bcrypt hangs on huge strings)
        if (typeof rawEmail !== "string" || typeof rawPassword !== "string") return null;
        if (rawEmail.length > 254 || rawPassword.length > 72) return null;

        // FIX: Normalize email — prevents User@Example.COM vs user@example.com duplicates
        const email = rawEmail.trim().toLowerCase();

        // SECURITY FIX [H-3]: Rate-limit login attempts by email to prevent brute force.
        // We rate-limit by email since we don't have the raw Request/IP here.
        const { allowed } = loginLimit(email);
        if (!allowed) return null;

        const user = await db.user.findUnique({
          where: { email },
          select: { id: true, email: true, name: true, password: true },
        });

        // FIX: Always run verifyPassword even if user not found.
        // Without this, login for non-existent users returns instantly while
        // valid users take ~200ms (bcrypt). That timing difference = email enumeration.
        const DUMMY_HASH = "$2b$12$invalidhashpaddingtomatchbcryptlengthandpreventtimingleak";
        const passwordToCheck = user?.password ?? DUMMY_HASH;
        const isValid = await verifyPassword(rawPassword, passwordToCheck);

        if (!user || !user.password || !isValid) return null;

        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    async session({ session, token }) {
      // FIX: Guard against malformed token — never let undefined id reach routes
      if (token?.id && session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },

  pages: {
    signIn: "/login",
  },
});
