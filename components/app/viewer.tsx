"use client";
import { useConvexAuth, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { createContext, useContext, useEffect, type ReactNode } from "react";
import { api } from "@/convex/_generated/api";
import { withNext } from "@/lib/next-path";

export type Viewer = NonNullable<FunctionReturnType<typeof api.auth.account.me>>;

const ViewerContext = createContext<Viewer | null>(null);

/** Undefined while loading. Someone signed out is sent to sign in, and brought back after. */
export function useLoadViewer(): Viewer | undefined {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const me = useQuery(api.auth.account.me, isAuthenticated ? {} : "skip");
  const signedOut = !isLoading && (!isAuthenticated || me === null);

  useEffect(() => {
    if (!signedOut) return;
    const { pathname, search } = window.location;
    window.location.replace(withNext("/sign-in", pathname + search));
  }, [signedOut]);

  return me ?? undefined;
}

export function ViewerProvider({ viewer, children }: { viewer: Viewer; children: ReactNode }) {
  return <ViewerContext value={viewer}>{children}</ViewerContext>;
}

/** The signed-in person. Works anywhere inside /learn and /admin. */
export function useViewer(): Viewer {
  const viewer = useContext(ViewerContext);
  if (!viewer) throw new Error("useViewer needs an AppShell above it");
  return viewer;
}
