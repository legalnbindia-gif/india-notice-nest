import { createServerFn } from "@tanstack/react-start";
import { setCookie, deleteCookie } from "@tanstack/react-start/server";
import { ADMIN_SESSION_COOKIE, SESSION_COOKIE } from "../server/cookies";
import {
  ENV_ADMIN_ID,
  SUPER_ADMIN_DISPLAY_NAME,
  envAdminCredentials,
  hashPassword,
  issueSession,
  revokeCurrentSession,
  currentSessionId,
  safeEqual,
} from "../server/auth";
import {
  createAdmin,
  createUser,
  findAdminByEmail,
  findUserByEmail,
  getStore,
  logActivity,
} from "../server/store";
import { verifyPassword } from "../server/auth";
import { enforceRateLimit } from "../server/ratelimit";
import { sendWelcomeEmail } from "../server/email";

export type SessionUser = { id: string; email: string; name: string };
export type SessionAdmin = {
  id: string;
  email: string;
  role: "super" | "base";
  displayName: string;
};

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
  const id = await currentSessionId("user");
  if (!id) return null;
  const s = await getStore();
  const u = await s.users.findOne({ _id: id });
  if (!u) return null;
  return { id: u._id, email: u.email, name: u.name } satisfies SessionUser;
});

export const getCurrentAdmin = createServerFn({ method: "GET" }).handler(async () => {
  const id = await currentSessionId("admin");
  if (!id) return null;
  if (id === ENV_ADMIN_ID) {
    const envAdmin = envAdminCredentials();
    if (!envAdmin) return null;
    return {
      id: ENV_ADMIN_ID,
      email: envAdmin.username,
      role: "super" as const,
      displayName: SUPER_ADMIN_DISPLAY_NAME,
    } satisfies SessionAdmin;
  }
  const s = await getStore();
  const a = await s.admins.findOne({ _id: id });
  if (!a || (a.status && a.status !== "active")) return null;
  return {
    id: a._id,
    email: a.email,
    role: a.role ?? "super",
    displayName: a.username ?? a.email,
  } satisfies SessionAdmin;
});

/** Why the admin session is (not) usable, so the console can explain it. */
export const adminSessionState = createServerFn({ method: "GET" }).handler(async () => {
  const id = await currentSessionId("admin");
  if (!id) return { state: "signed-out" as const };
  if (id === ENV_ADMIN_ID) {
    return envAdminCredentials() ? { state: "active" as const } : { state: "signed-out" as const };
  }
  const admin = await (await getStore()).admins.findOne({ _id: id });
  if (!admin) return { state: "signed-out" as const };
  if (admin.status === "paused") return { state: "paused" as const };
  if (admin.status === "revoked") return { state: "revoked" as const };
  return { state: "active" as const };
});

export const signupUser = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { email: string; password: string; name: string })
  .handler(async ({ data }) => {
    const email = data.email.trim().toLowerCase();
    const name = data.name.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("Enter a valid email address.");
    if (data.password.length < 8) throw new Error("Use at least 8 characters for your password.");
    await enforceRateLimit("signup", email, 5, 60);
    if (name.length < 2) throw new Error("Enter your full name.");
    const existing = await findUserByEmail(email);
    if (existing) throw new Error("An account with this email already exists. Please log in.");
    const user = await createUser(email, hashPassword(data.password), name);
    const token = await issueSession("user", user._id);
    setCookie(SESSION_COOKIE, token, cookieOptions());
    await logActivity(user._id, "signup", `New account: ${email}`);
    await sendWelcomeEmail(user);
    return { id: user._id, email: user.email, name: user.name } satisfies SessionUser;
  });

export const loginUser = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { email: string; password: string })
  .handler(async ({ data }) => {
    const email = data.email.trim().toLowerCase();
    await enforceRateLimit("login", email, 8, 60);
    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(data.password, user.passwordHash)) {
      throw new Error("Email or password is incorrect.");
    }
    const token = await issueSession("user", user._id);
    setCookie(SESSION_COOKIE, token, cookieOptions());
    return { id: user._id, email: user.email, name: user.name } satisfies SessionUser;
  });

export const logoutUser = createServerFn({ method: "POST" }).handler(async () => {
  await revokeCurrentSession("user");
  deleteCookie(SESSION_COOKIE, { path: "/" });
  return { ok: true };
});

export const adminLogin = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { email: string; password: string })
  .handler(async ({ data }) => {
    const input = data.email.trim();
    await enforceRateLimit("admin-login", input.toLowerCase(), 5, 60);
    const envAdmin = envAdminCredentials();
    if (
      envAdmin &&
      safeEqual(input, envAdmin.username) &&
      safeEqual(data.password, envAdmin.password)
    ) {
      const token = await issueSession("admin", ENV_ADMIN_ID);
      setCookie(ADMIN_SESSION_COOKIE, token, cookieOptions());
      await logActivity(ENV_ADMIN_ID, "admin_login", "Super admin signed in");
      return {
        id: ENV_ADMIN_ID,
        email: envAdmin.username,
        role: "super" as const,
        displayName: SUPER_ADMIN_DISPLAY_NAME,
      } satisfies SessionAdmin;
    }

    // Base admins sign in with a username; older admins used an email.
    const store = await getStore();
    const admin =
      (await findAdminByEmail(input.toLowerCase())) ??
      (await store.admins.findOne({ username: input }));
    if (!admin || !verifyPassword(data.password, admin.passwordHash)) {
      throw new Error("Administrator credentials are incorrect.");
    }
    if (admin.status && admin.status !== "active") {
      throw new Error(
        admin.status === "paused"
          ? "Your admin access has been paused by the registry administrator. Please contact them if you think this is a mistake."
          : "Your admin access has been revoked by the registry administrator. Please contact them if you think this is a mistake.",
      );
    }
    const token = await issueSession("admin", admin._id);
    setCookie(ADMIN_SESSION_COOKIE, token, cookieOptions());
    await logActivity(admin._id, "admin_login", `Admin signed in: ${admin.username ?? admin.email}`);
    return {
      id: admin._id,
      email: admin.email,
      role: admin.role ?? "super",
      displayName: admin.username ?? admin.email,
    } satisfies SessionAdmin;
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  await revokeCurrentSession("admin");
  deleteCookie(ADMIN_SESSION_COOKIE, { path: "/" });
  return { ok: true };
});

export const adminSignup = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { email: string; password: string })
  .handler(async ({ data }) => {
    const email = data.email.trim().toLowerCase();
    await enforceRateLimit("admin-signup", email, 3, 60);
    if (data.password.length < 10) throw new Error("Use at least 10 characters for the admin password.");

    // Only the very first administrator may be created this way.
    const store = await getStore();
    const firstAdmin = await store.admins.findOne({});
    if (firstAdmin || envAdminCredentials()) {
      throw new Error("An administrator already exists. Please sign in instead.");
    }
    const existing = await findAdminByEmail(email);
    if (existing) throw new Error("An admin with this email already exists.");
    const admin = await createAdmin(email, hashPassword(data.password));
    const token = await issueSession("admin", admin._id);
    setCookie(ADMIN_SESSION_COOKIE, token, cookieOptions());
    await logActivity(admin._id, "admin_signup", `Admin account created: ${email}`);
    return {
      id: admin._id,
      email: admin.email,
      role: admin.role ?? "super",
      displayName: admin.username ?? admin.email,
    } satisfies SessionAdmin;
  });
