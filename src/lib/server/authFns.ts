import { createServerFn } from "@tanstack/react-start";
import { setCookie, deleteCookie } from "@tanstack/react-start/server";
import { ADMIN_SESSION_COOKIE, SESSION_COOKIE } from "./cookies";
import { hashPassword, issueSession, revokeSession, currentSessionId } from "./auth";
import {
  createAdmin,
  createUser,
  findAdminByEmail,
  findUserByEmail,
  getStore,
  logActivity,
} from "./store";
import { verifyPassword } from "./auth";

export type SessionUser = { id: string; email: string; name: string };
export type SessionAdmin = { id: string; email: string };

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env["NODE_ENV"] === "production",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  };
}

export const getCurrentUser = createServerFn({ method: "GET" }).handler(async () => {
  const id = currentSessionId("user");
  if (!id) return null;
  const s = await getStore();
  const u = await s.users.findOne({ _id: id });
  if (!u) return null;
  return { id: u._id, email: u.email, name: u.name } satisfies SessionUser;
});

export const getCurrentAdmin = createServerFn({ method: "GET" }).handler(async () => {
  const id = currentSessionId("admin");
  if (!id) return null;
  const s = await getStore();
  const a = await s.admins.findOne({ _id: id });
  if (!a) return null;
  return { id: a._id, email: a.email } satisfies SessionAdmin;
});

export const signupUser = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { email: string; password: string; name: string })
  .handler(async ({ data }) => {
    const email = data.email.trim().toLowerCase();
    const name = data.name.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("Enter a valid email address.");
    if (data.password.length < 8) throw new Error("Use at least 8 characters for your password.");
    if (name.length < 2) throw new Error("Enter your full name.");
    const existing = await findUserByEmail(email);
    if (existing) throw new Error("An account with this email already exists. Please log in.");
    const user = await createUser(email, hashPassword(data.password), name);
    const token = issueSession("user", user._id);
    setCookie(SESSION_COOKIE, token, cookieOptions());
    await logActivity(user._id, "signup", `New account: ${email}`);
    return { id: user._id, email: user.email, name: user.name } satisfies SessionUser;
  });

export const loginUser = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { email: string; password: string })
  .handler(async ({ data }) => {
    const email = data.email.trim().toLowerCase();
    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(data.password, user.passwordHash)) {
      throw new Error("Email or password is incorrect.");
    }
    const token = issueSession("user", user._id);
    setCookie(SESSION_COOKIE, token, cookieOptions());
    return { id: user._id, email: user.email, name: user.name } satisfies SessionUser;
  });

export const logoutUser = createServerFn({ method: "POST" }).handler(async () => {
  deleteCookie(SESSION_COOKIE, { path: "/" });
  return { ok: true };
});

export const adminLogin = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { email: string; password: string })
  .handler(async ({ data }) => {
    const email = data.email.trim().toLowerCase();
    const admin = await findAdminByEmail(email);
    if (!admin || !verifyPassword(data.password, admin.passwordHash)) {
      throw new Error("Administrator credentials are incorrect.");
    }
    const token = issueSession("admin", admin._id);
    setCookie(ADMIN_SESSION_COOKIE, token, cookieOptions());
    await logActivity(admin._id, "admin_login", `Admin signed in: ${email}`);
    return { id: admin._id, email: admin.email } satisfies SessionAdmin;
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  deleteCookie(ADMIN_SESSION_COOKIE, { path: "/" });
  return { ok: true };
});

export const adminSignup = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { email: string; password: string })
  .handler(async ({ data }) => {
    const email = data.email.trim().toLowerCase();
    if (data.password.length < 10) throw new Error("Use at least 10 characters for the admin password.");
    const existing = await findAdminByEmail(email);
    if (existing) throw new Error("An admin with this email already exists.");
    const admin = await createAdmin(email, hashPassword(data.password));
    const token = issueSession("admin", admin._id);
    setCookie(ADMIN_SESSION_COOKIE, token, cookieOptions());
    await logActivity(admin._id, "admin_signup", `Admin account created: ${email}`);
    return { id: admin._id, email: admin.email } satisfies SessionAdmin;
  });
