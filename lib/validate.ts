// lib/validate.ts
// Centralised input validation. Use these in every API route — never trust raw req.json().

export interface ValidationError {
  field: string;
  message: string;
}

export function validateEmail(email: unknown): string | ValidationError {
  if (typeof email !== "string") return { field: "email", message: "Email must be a string" };
  const trimmed = email.trim().toLowerCase();
  if (!trimmed) return { field: "email", message: "Email is required" };
  if (trimmed.length > 254) return { field: "email", message: "Email too long" };
  // RFC 5322 simplified
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { field: "email", message: "Invalid email format" };
  }
  return trimmed;
}

export function validatePassword(password: unknown): string | ValidationError {
  if (typeof password !== "string") return { field: "password", message: "Password must be a string" };
  if (!password) return { field: "password", message: "Password is required" };
  if (password.length < 8) return { field: "password", message: "Password must be at least 8 characters" };
  // 72 char limit: bcrypt silently truncates beyond this — be explicit
  if (password.length > 72) return { field: "password", message: "Password must be 72 characters or fewer" };
  return password;
}

export function validateName(name: unknown): string | null | ValidationError {
  if (name === undefined || name === null) return null; // name is optional
  if (typeof name !== "string") return { field: "name", message: "Name must be a string" };
  const trimmed = name.trim();
  if (trimmed.length > 100) return { field: "name", message: "Name too long (max 100 characters)" };
  return trimmed || null;
}

export function isValidationError(val: unknown): val is ValidationError {
  return typeof val === "object" && val !== null && "field" in val && "message" in val;
}
