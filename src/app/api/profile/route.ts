import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { validateName, isValidationError } from "@/lib/validate";

// Reusable auth guard — returns userId or a 401 response
async function requireUserId(): Promise<string | NextResponse> {
  const session = await auth();
  // FIX: Check session.user.id explicitly — session.user can exist with an undefined id
  // if the JWT callback didn't run correctly (e.g. after token rotation edge cases)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return session.user.id;
}

// GET /api/profile
export async function GET() {
  const userIdOrResponse = await requireUserId();
  if (userIdOrResponse instanceof NextResponse) return userIdOrResponse;
  const userId = userIdOrResponse;

  const user = await db.user.findUnique({
    where: { id: userId },
    // FIX: Always use explicit select — never rely on Prisma default which returns ALL fields
    // including the hashed password. One forgotten select = credential leak.
    select: { id: true, name: true, email: true, image: true, createdAt: true },
  });

  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  return NextResponse.json({ user });
}

// PATCH /api/profile
export async function PATCH(req: NextRequest) {
  const userIdOrResponse = await requireUserId();
  if (userIdOrResponse instanceof NextResponse) return userIdOrResponse;
  const userId = userIdOrResponse;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  // FIX: Destructure only the field we expect — ignore everything else in the body.
  // Without this, a crafted body like { name: "x", email: "admin@...", role: "admin" }
  // could potentially update unintended fields if someone adds them carelessly later.
  const { name: rawName } = body as Record<string, unknown>;

  const nameResult = validateName(rawName);
  if (isValidationError(nameResult)) {
    return NextResponse.json({ error: nameResult.message }, { status: 400 });
  }

  if (nameResult === null) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  // FIX: Always update by session userId — NEVER by any id from the request body.
  // This is the IDOR fix: userId comes from the verified JWT, not from the client.
  const user = await db.user.update({
    where: { id: userId },
    data: { name: nameResult },
    select: { id: true, name: true, email: true },
  });

  return NextResponse.json({ user });
}
