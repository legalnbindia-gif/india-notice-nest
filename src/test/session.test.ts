import { describe, expect, it, vi } from "vitest";

// The session cookie is read from the request; stub it for the test.
const { cookieJar } = vi.hoisted(() => ({ cookieJar: {} as Record<string, string> }));
vi.mock("@tanstack/react-start/server", () => ({
  getCookie: (name: string) => cookieJar[name],
}));

import { ADMIN_SESSION_COOKIE, SESSION_COOKIE } from "@/lib/server/cookies";
import { currentSessionId, issueSession, revokeSession } from "@/lib/server/auth";
import { getStore } from "@/lib/server/store";

describe("sessions", () => {
  it("persists a session so it survives a page refresh, then revokes it", async () => {
    const token = await issueSession("user", "usr_persisted");
    cookieJar[SESSION_COOKIE] = token;

    // A refresh only sends the cookie back; the record comes from the store.
    expect(await currentSessionId("user")).toBe("usr_persisted");

    await revokeSession(token);
    expect(await currentSessionId("user")).toBeNull();
  });

  it("rejects a session issued for a different role", async () => {
    const store = await getStore();
    await store.admins.insertOne({
      _id: "adm_1",
      email: "adm1@example.com",
      passwordHash: "salt:hash",
      role: "super",
      status: "active",
      createdAt: new Date(),
    });
    const token = await issueSession("admin", "adm_1");
    cookieJar[ADMIN_SESSION_COOKIE] = token;
    expect(await currentSessionId("user")).toBeNull();
    expect(await currentSessionId("admin")).toBe("adm_1");
    await revokeSession(token);
  });

  it("drops expired sessions", async () => {
    const token = await issueSession("user", "usr_expired");
    const store = await getStore();
    const record = await store.sessions.findOne({ _id: token });
    expect(record).not.toBeNull();
    await store.sessions.deleteOne({ _id: token });
    await store.sessions.insertOne({
      ...record!,
      expiresAt: new Date(Date.now() - 1000),
    });
    cookieJar[SESSION_COOKIE] = token;
    expect(await currentSessionId("user")).toBeNull();
  });
});
