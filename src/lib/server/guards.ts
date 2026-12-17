import { currentSessionId } from "./auth";

export function requireUserId(): string {
  const id = currentSessionId("user");
  if (!id) throw new Error("Please log in to continue.");
  return id;
}

export async function requireAdminId(): Promise<string> {
  const id = currentSessionId("admin");
  if (!id) throw new Error("Admin access required.");
  return id;
}
