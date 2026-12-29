"use client";
import { ConvexProviderWithAuth, ConvexReactClient } from "convex/react";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Null means signed out. A bad connection is not signed out, so it keeps trying. */
async function requestToken(): Promise<string | null> {
  for (let wait = 1000; ; wait = Math.min(wait * 2, 15_000)) {
    try {
      const res = await fetch("/api/auth/token", { method: "POST" });
      if (res.ok) return ((await res.json()) as { accessToken: string | null }).accessToken;
      if (res.status < 500) return null;
    } catch {
      // Offline. Try again below
    }
    await sleep(wait);
  }
}

function useAptivanceAuth() {
  const [state, setState] = useState({ isLoading: true, isAuthenticated: false });

  useEffect(() => {
    let live = true;
    void requestToken().then((token) => {
      if (live) setState({ isLoading: false, isAuthenticated: token !== null });
    });
    return () => {
      live = false;
    };
  }, []);

  // Convex asks again shortly before the 10 minutes are up. The token stays in memory only
  const fetchAccessToken = useCallback(async () => {
    const token = await requestToken();
    if (token === null) setState({ isLoading: false, isAuthenticated: false });
    return token;
  }, []);

  return useMemo(() => ({ ...state, fetchAccessToken }), [state, fetchAccessToken]);
}

/** For /learn, /admin and /checkout only, so public pages do not carry it. */
export function ConvexAuthProvider({ children }: { children: ReactNode }) {
  return (
    <ConvexProviderWithAuth client={convex} useAuth={useAptivanceAuth}>
      {children}
    </ConvexProviderWithAuth>
  );
}
