import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { getCookie } from "@tanstack/react-start/server";
import { SESSION_COOKIE, ADMIN_SESSION_COOKIE } from "./cookies";


const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

type SessionRecord = {
  kind: "user" | "admin";
  subjectId: string;
  expiresAt: number;
};

declare global {
  interface ProcessEnv {
    MONGODB_URI?: string;
    CASHFREE_APP_ID?: string;
    CASHFREE_SECRET?: string;
    CLOUDINARY_CLOUD_NAME?: string;
    CLOUDINARY_UPLOAD_PRESET?: string;
    PUBLIC_BASE_URL?: string;
    NODE_ENV?: string;
  }
}

const sessions: Map<string, SessionRecord> = new Map();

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

export function issueSession(kind: "user" | "admin", subjectId: string): string {
  const token = newToken();
  sessions.set(token, { kind, subjectId, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

export function revokeSession(token: string) {
  sessions.delete(token);
}

export function currentSessionId(kind: "user" | "admin"): string | null {
  const name = kind === "admin" ? ADMIN_SESSION_COOKIE : SESSION_COOKIE;
  const token = getCookie(name);
  if (!token) return null;
  const rec = sessions.get(token);
  if (!rec || rec.kind !== kind || rec.expiresAt < Date.now()) {
    sessions.delete(token);
    return null;
  }
  return rec.subjectId;
}

export { sessions, SESSION_COOKIE, ADMIN_SESSION_COOKIE };
