// lib/api.ts
// A typed fetch wrapper for calling your own API routes from the frontend.
// Automatically handles 401 (redirect to login) and throws on errors.

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function apiFetch<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (res.status === 401) {
    window.location.href = "/login";
    throw new ApiError(401, "Unauthorized");
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.error ?? "Request failed");
  }

  return res.json();
}

// ── Usage examples ───────────────────────────────────────────────────────────
//
// GET:
//   const data = await apiFetch<{ user: User }>("/api/profile");
//
// POST:
//   const result = await apiFetch<{ id: string }>("/api/items", {
//     method: "POST",
//     body: JSON.stringify({ name: "my item" }),
//   });
//
// DELETE:
//   await apiFetch(`/api/items/${id}`, { method: "DELETE" });
