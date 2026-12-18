import { currentSessionId } from "./auth";

export async function requireUserId(): Promise<string> {
  const id = await currentSessionId("user");
  if (!id) throw new Error("Please log in to continue.");
  return id;
}

export async function requireAdminId(): Promise<string> {
  const id = await currentSessionId("admin");
  if (!id) throw new Error("Admin access required.");
  return id;
}
