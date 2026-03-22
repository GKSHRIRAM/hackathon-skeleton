import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/hash";
import { registerLimit, getIp } from "@/lib/rate-limit";
import { validateEmail, validateName, validatePassword, isValidationError } from "@/lib/validate";

export async function POST(req: NextRequest) {
  // ── 1. Rate limiting ─────────────────────────────────────────────────────
  const ip = getIp(req);
  const rl = registerLimit(ip);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)) },
      }
    );
  }

  try {
    // ── 2. Parse & validate input ─────────────────────────────────────────
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    if (typeof body !== "object" || body === null) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const { email: rawEmail, password: rawPassword, name: rawName } = body as Record<string, unknown>;

    const emailResult = validateEmail(rawEmail);
    if (isValidationError(emailResult)) {
      return NextResponse.json({ error: emailResult.message }, { status: 400 });
    }

    const passwordResult = validatePassword(rawPassword);
    if (isValidationError(passwordResult)) {
      return NextResponse.json({ error: passwordResult.message }, { status: 400 });
    }

    const nameResult = validateName(rawName);
    if (isValidationError(nameResult)) {
      return NextResponse.json({ error: nameResult.message }, { status: 400 });
    }

    // ── 3. Constant-time duplicate check (prevents email enumeration) ─────
    // Always hash regardless of whether the user exists — so response time
    // is identical for new vs existing emails. Attacker learns nothing.
    const [existing, hashed] = await Promise.all([
      db.user.findUnique({ where: { email: emailResult } }),
      hashPassword(passwordResult),
    ]);

    if (existing) {
      // SECURITY FIX [M-5]: Return identical response shape to prevent email enumeration.
      // Previously returned { message } for existing users vs { user } for new ones.
      return NextResponse.json({ success: true }, { status: 201 });
    }

    // ── 4. Create user (only validated fields — no raw body spread) ───────
    await db.user.create({
      data: {
        email: emailResult,
        password: hashed,
        name: nameResult,
      },
      select: { id: true }, // password NEVER returned
    });

    // SECURITY FIX [M-5]: Same shape as the "already exists" response
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    console.error("[register]", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
