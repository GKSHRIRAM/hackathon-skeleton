import { handlers } from "@/lib/auth";

// This single file handles ALL auth routes:
// GET/POST /api/auth/signin
// GET/POST /api/auth/signout
// GET/POST /api/auth/callback/google
// GET      /api/auth/session
// etc.
export const { GET, POST } = handlers;
