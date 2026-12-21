import { currentSessionId, ENV_ADMIN_ID, envAdminCredentials } from "./auth";
import { getStore } from "./store";

export async function requireUserId(): Promise<string> {
  const id = await currentSessionId("user");
  if (!id) throw new Error("Please log in to continue.");
  return id;
}

/** Any active admin (super or base). */
export async function requireAdminId(): Promise<string> {
  const id = await currentSessionId("admin");
  if (!id) throw new Error("Admin access required.");
  if (id === ENV_ADMIN_ID) {
    // A stale env-admin session must not outlive the configured credentials.
    if (!envAdminCredentials()) throw new Error("Admin access required.");
    return id;
  }

  const admin = await (await getStore()).admins.findOne({ _id: id });
  if (!admin) throw new Error("Admin access required.");
  if (admin.status && admin.status !== "active") {
    throw new Error("Your admin access is restricted. Contact the registry administrator.");
  }
  return id;
}

/** Only the super admin: environment admin or a database admin with the super role. */
export async function requireSuperAdminId(): Promise<string> {
  const id = await requireAdminId();
  if (id === ENV_ADMIN_ID) return id;

  const admin = await (await getStore()).admins.findOne({ _id: id });
  if (!admin || (admin.role ?? "super") !== "super") {
    throw new Error("Super admin access required.");
  }
  return id;
}
