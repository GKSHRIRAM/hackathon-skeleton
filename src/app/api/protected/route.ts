import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

// ── Template for every protected API route ───────────────────────────────────
// Copy this file, rename the folder, and add your logic below the auth guard.
//
// FIX: Check session.user.id specifically, not just session.user.
// session.user can be truthy while session.user.id is undefined if the JWT
// callback fails silently. Always guard the ID you're about to use.

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id; // safe to use from here on

  // ── Your logic goes below this line ──────────────────────────────────────
  return NextResponse.json({
    message: "You are authenticated!",
    userId,
  });
}
