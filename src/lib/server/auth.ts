import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { getCookie } from "@tanstack/react-start/server";
import { SESSION_COOKIE, ADMIN_SESSION_COOKIE } from "./cookies";
import { getStore } from "./store";


const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

export const ENV_ADMIN_ID = "env-admin";

/** Public label for the environment admin; never expose its login name. */
export const SUPER_ADMIN_DISPLAY_NAME = "superadmin";

export function envAdminCredentials(): { username: string; password: string } | null {
  const username = process.env["ADMIN_USERNAME"];
  const password = process.env["ADMIN_PASSWORD"];
  if (!username || !password) return null;
  return { username, password };
}

export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

declare global {
  interface ProcessEnv {
    MONGODB_URI?: string;
    CASHFREE_APP_ID?: string;
    CASHFREE_SECRET?: string;
    CASHFREE_TEST_APP_ID?: string;
    CASHFREE_TEST_SECRET_KEY?: string;
    CASHFREE_PROD_APP_ID?: string;
    CASHFREE_PROD_SECRET_KEY?: string;
    ADMIN_USERNAME?: string;
    ADMIN_PASSWORD?: string;
    CLOUDINARY_CLOUD_NAME?: string;
    CLOUDINARY_API_KEY?: string;
    CLOUDINARY_API_SECRET?: string;
    PUBLIC_BASE_URL?: string;
    NODE_ENV?: string;
  }
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  if (candidate.length !== expected.length) return false;
  return timingSafeEqual(candidate, expected);
}

function newToken(): string {
  return randomBytes(32).toString("hex");
}

export async function issueSession(kind: "user" | "admin", subjectId: string): Promise<string> {
  const token = newToken();
  const store = await getStore();
  // Opportunistic cleanup of expired sessions.
  await store.sessions.deleteMany({ expiresAt: { $lt: new Date() } }).catch(() => undefined);
  await store.sessions.insertOne({
    _id: token,
    kind,
    subjectId,
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + SESSION_TTL_MS),
  });
  return token;
}

export async function revokeSession(token: string) {
  const store = await getStore();
  await store.sessions.deleteOne({ _id: token });
}

/** Revokes the session referenced by the current request's cookie, if any. */
export async function revokeCurrentSession(kind: "user" | "admin") {
  const token = getCookie(kind === "admin" ? ADMIN_SESSION_COOKIE : SESSION_COOKIE);
  if (token) await revokeSession(token);
}

export async function currentSessionId(kind: "user" | "admin"): Promise<string | null> {
  const name = kind === "admin" ? ADMIN_SESSION_COOKIE : SESSION_COOKIE;
  const token = getCookie(name);
  if (!token) return null;
  // Sessions live in the store, not process memory, so a page refresh (or a
  // different server instance) still finds them.
  const store = await getStore();
  const rec = await store.sessions.findOne({ _id: token });
  if (!rec || rec.kind !== kind || rec.expiresAt.getTime() < Date.now()) {
    if (rec) await store.sessions.deleteOne({ _id: token });
    return null;
  }
  return rec.subjectId;
}

export { SESSION_COOKIE, ADMIN_SESSION_COOKIE };
