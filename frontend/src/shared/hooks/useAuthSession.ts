import { useEffect, useState } from "react";

import { readSession, type AuthSession } from "../utils/session";

/** The current login session; updates if another tab signs in or out. */
export function useAuthSession(): AuthSession {
  const [session, setSession] = useState<AuthSession>(readSession);

  useEffect(() => {
    const onStorage = () => setSession(readSession());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return session;
}