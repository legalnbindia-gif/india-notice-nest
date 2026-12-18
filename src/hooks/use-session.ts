import { useEffect, useState } from "react";
import { getCurrentAdmin, getCurrentUser, type SessionUser } from "@/lib/api/authFns";

/**
 * Client-side view of the signed-in user.
 * `undefined` while loading, `null` when signed out, the user when signed in.
 */
export function useSessionUser(): SessionUser | null | undefined {
  const [user, setUser] = useState<SessionUser | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    getCurrentUser().then(
      (value) => alive && setUser(value),
      () => alive && setUser(null),
    );
    return () => {
      alive = false;
    };
  }, []);
  return user;
}

/** `undefined` while loading, otherwise whether an admin session exists. */
export function useSessionAdmin(): boolean | undefined {
  const [admin, setAdmin] = useState<boolean | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    getCurrentAdmin().then(
      (value) => alive && setAdmin(Boolean(value)),
      () => alive && setAdmin(false),
    );
    return () => {
      alive = false;
    };
  }, []);
  return admin;
}
